import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  LocalDocumentClient, GetCommand, PutCommand, QueryCommand, ScanCommand,
  UpdateCommand, TransactWriteCommand,
} from '../src/config/localDatabase';

describe('Local SQLite document store', () => {
  let directory: string;
  let client: LocalDocumentClient;

  beforeEach(() => {
    directory = fs.mkdtempSync(path.join(os.tmpdir(), 'parkkaro-sqlite-'));
    client = new LocalDocumentClient(path.join(directory, 'test.sqlite'));
  });

  afterEach(() => {
    client.close();
    fs.rmSync(directory, { recursive: true, force: true });
  });

  it('persists, queries, filters, and updates parking documents', async () => {
    await client.send(new PutCommand({
      TableName: 'parkkaro-parking',
      Item: { listingId: 'spot-1', area: 'Whitefield', pricePerHour: 40, status: 'ACTIVE' },
    }));
    const result = await client.send(new QueryCommand({
      TableName: 'parkkaro-parking',
      KeyConditionExpression: 'area = :area AND pricePerHour <= :price',
      ExpressionAttributeValues: { ':area': 'Whitefield', ':price': 50 },
    }));
    expect(result.Items).toHaveLength(1);

    const active = await client.send(new ScanCommand({
      TableName: 'parkkaro-parking',
      FilterExpression: '#status = :active',
      ExpressionAttributeNames: { '#status': 'status' },
      ExpressionAttributeValues: { ':active': 'ACTIVE' },
    }));
    expect(active.Items[0].listingId).toBe('spot-1');

    await client.send(new UpdateCommand({
      TableName: 'parkkaro-parking',
      Key: { listingId: 'spot-1' },
      UpdateExpression: 'SET #status = :status',
      ExpressionAttributeNames: { '#status': 'status' },
      ExpressionAttributeValues: { ':status': 'INACTIVE' },
      ReturnValues: 'ALL_NEW',
    }));
    const updated = await client.send(new GetCommand({
      TableName: 'parkkaro-parking', Key: { listingId: 'spot-1' },
    }));
    expect(updated.Item.status).toBe('INACTIVE');
  });

  it('rolls back all writes when a slot-lock transaction conflicts', async () => {
    const table = 'parkkaro-slot-locks';
    await client.send(new PutCommand({
      TableName: table,
      Item: { listingId: 'listing-1', slotKey: '2026-11-17#20', status: 'BOOKED' },
    }));
    await expect(client.send(new TransactWriteCommand({
      TransactItems: [
        { Put: {
          TableName: table,
          Item: { listingId: 'listing-1', slotKey: '2026-11-17#18', status: 'BOOKED' },
          ConditionExpression: 'attribute_not_exists(slotKey) OR #status = :released',
          ExpressionAttributeNames: { '#status': 'status' },
          ExpressionAttributeValues: { ':released': 'RELEASED' },
        } },
        { Put: {
          TableName: table,
          Item: { listingId: 'listing-1', slotKey: '2026-11-17#20', status: 'BOOKED' },
          ConditionExpression: 'attribute_not_exists(slotKey) OR #status = :released',
          ExpressionAttributeNames: { '#status': 'status' },
          ExpressionAttributeValues: { ':released': 'RELEASED' },
        } },
      ],
    }))).rejects.toMatchObject({ name: 'TransactionCanceledException' });

    const rolledBack = await client.send(new GetCommand({
      TableName: table, Key: { listingId: 'listing-1', slotKey: '2026-11-17#18' },
    }));
    expect(rolledBack.Item).toBeUndefined();
  });

  it('supports begins_with queries on composite keys', async () => {
    await client.send(new PutCommand({
      TableName: 'parkkaro-slot-locks',
      Item: { listingId: 'listing-1', slotKey: '2026-11-17#20', status: 'BOOKED' },
    }));
    const result = await client.send(new QueryCommand({
      TableName: 'parkkaro-slot-locks',
      KeyConditionExpression: 'listingId = :listing AND begins_with(slotKey, :date)',
      ExpressionAttributeValues: { ':listing': 'listing-1', ':date': '2026-11-17#' },
    }));
    expect(result.Items).toHaveLength(1);
  });
});
