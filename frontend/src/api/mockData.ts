import { ParkingListing } from '../types/parking';
import { Booking } from '../types/booking';
import { Vehicle } from '../types/vehicle';
import { Review } from '../types/review';
import { Conversation, ChatMessage, NotificationItem } from '../types/message';
import { User } from '../types/user';

export const DEMO_USERS: Record<string, User> = {
  driver: {
    userId: 'driver_demo_1',
    email: 'driver1@demo.parkkaro.com',
    name: 'Tanvir Ahmed',
    phone: '+880 1711-000001',
    role: 'DRIVER',
    profileImage: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
    status: 'ACTIVE',
    createdAt: '2026-01-15T08:00:00.000Z',
    updatedAt: '2026-09-18T10:00:00.000Z'
  },
  host: {
    userId: 'host_demo_1',
    email: 'host1@demo.parkkaro.com',
    name: 'Mahmud Hasan',
    phone: '+880 1712-000010',
    role: 'HOST',
    profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    status: 'ACTIVE',
    createdAt: '2025-11-20T09:30:00.000Z',
    updatedAt: '2026-09-18T10:00:00.000Z'
  },
  admin: {
    userId: 'admin_demo_1',
    email: 'admin@demo.parkkaro.com',
    name: 'Ayesha Rahman (Admin)',
    phone: '+880 1710-000000',
    role: 'ADMIN',
    profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    status: 'ACTIVE',
    createdAt: '2025-10-01T00:00:00.000Z',
    updatedAt: '2026-09-18T10:00:00.000Z'
  }
};

export const DEMO_VEHICLES: Vehicle[] = [
  {
    vehicleId: 'veh_01',
    userId: 'driver_demo_1',
    vehicleNumber: 'DHAKA METRO-GA-35-4821',
    vehicleType: 'CAR',
    make: 'Toyota',
    model: 'Premio F-EX',
    color: 'Pearl White',
    isDefault: true,
    createdAt: '2026-02-10T11:00:00.000Z',
    updatedAt: '2026-02-10T11:00:00.000Z'
  },
  {
    vehicleId: 'veh_02',
    userId: 'driver_demo_1',
    vehicleNumber: 'DHAKA METRO-GHA-18-9012',
    vehicleType: 'EV',
    make: 'BYD',
    model: 'Atto 3',
    color: 'Surf Blue',
    isDefault: false,
    createdAt: '2026-04-18T14:30:00.000Z',
    updatedAt: '2026-04-18T14:30:00.000Z'
  },
  {
    vehicleId: 'veh_03',
    userId: 'driver_demo_1',
    vehicleNumber: 'DHAKA METRO-LA-42-7719',
    vehicleType: 'BIKE',
    make: 'Yamaha',
    model: 'FZ-S V3',
    color: 'Matte Black',
    isDefault: false,
    createdAt: '2026-06-05T09:15:00.000Z',
    updatedAt: '2026-06-05T09:15:00.000Z'
  }
];

export const DEMO_LISTINGS: ParkingListing[] = [
  {
    listingId: 'listing_01',
    hostId: 'host_demo_1',
    title: 'Police Plaza Proximity Covered Bay',
    description: 'Ultra-safe covered basement parking just 150m from Police Plaza Concord, Gulshan 1. 24/7 security guard, high-res CCTV surveillance, bright LED lighting, and direct elevator access.',
    address: 'House 14, Road 144, Gulshan 1, Dhaka 1212',
    area: 'Gulshan',
    city: 'Dhaka',
    latitude: 23.7732,
    longitude: 90.4167,
    parkingType: 'BASEMENT',
    capacity: 4,
    vehicleTypes: ['CAR', 'SUV', 'EV'],
    pricePerHour: 80,
    pricePerDay: 550,
    monthlyPrice: 8000,
    amenities: ['covered', 'cctv', 'security', 'lighting', 'evCharging', 'accessible', '24x7'],
    photos: [
      'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=1200&q=80'
    ],
    availability: {
      monday: { open: '06:00', close: '23:30' },
      tuesday: { open: '06:00', close: '23:30' },
      wednesday: { open: '06:00', close: '23:30' },
      thursday: { open: '06:00', close: '23:30' },
      friday: { open: '07:00', close: '23:00' },
      saturday: { open: '07:00', close: '23:59' },
      sunday: { open: '06:00', close: '23:30' }
    },
    cancellationPolicy: 'FLEXIBLE',
    rating: 4.9,
    reviewCount: 38,
    status: 'ACTIVE',
    createdAt: '2026-01-20T10:00:00.000Z',
    updatedAt: '2026-09-18T10:00:00.000Z'
  },
  {
    listingId: 'listing_02',
    hostId: 'host_demo_1',
    title: 'Banani Road 11 Private Garage',
    description: 'Gated, private residential garage right off Banani Road 11, walking distance to major cafes, corporate offices, and retail flagship stores. Safe neighborhood with caretaker.',
    address: 'House 42, Road 11, Block F, Banani, Dhaka 1213',
    area: 'Banani',
    city: 'Dhaka',
    latitude: 23.7918,
    longitude: 90.4055,
    parkingType: 'GARAGE',
    capacity: 2,
    vehicleTypes: ['CAR', 'SUV'],
    pricePerHour: 110,
    pricePerDay: 750,
    monthlyPrice: 10500,
    amenities: ['covered', 'cctv', 'security', 'lighting', '24x7'],
    photos: [
      'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=1200&q=80'
    ],
    availability: {
      monday: { open: '07:00', close: '23:00' },
      tuesday: { open: '07:00', close: '23:00' },
      wednesday: { open: '07:00', close: '23:00' },
      thursday: { open: '07:00', close: '23:00' },
      friday: { open: '08:00', close: '22:00' },
      saturday: { open: '08:00', close: '23:59' },
      sunday: { open: '07:00', close: '23:00' }
    },
    cancellationPolicy: 'MODERATE',
    rating: 4.8,
    reviewCount: 29,
    status: 'ACTIVE',
    createdAt: '2026-02-14T08:00:00.000Z',
    updatedAt: '2026-09-17T11:20:00.000Z'
  },
  {
    listingId: 'listing_03',
    hostId: 'host_demo_2',
    title: 'Dhanmondi Satmasjid Road EV Hub',
    description: 'Dedicated Type 2 AC EV charger bay with wide turning radius. Covered ground-floor parking ideal for visitors to Satmasjid Road restaurants and Shimanto Square.',
    address: 'House 28, Road 9/A, Dhanmondi, Dhaka 1209',
    area: 'Dhanmondi',
    city: 'Dhaka',
    latitude: 23.7465,
    longitude: 90.3712,
    parkingType: 'COVERED',
    capacity: 3,
    vehicleTypes: ['CAR', 'SUV', 'EV'],
    pricePerHour: 70,
    pricePerDay: 480,
    monthlyPrice: 6500,
    amenities: ['covered', 'evCharging', 'cctv', 'lighting', 'accessible'],
    photos: [
      'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=1200&q=80'
    ],
    availability: {
      monday: { open: '06:00', close: '22:00' },
      tuesday: { open: '06:00', close: '22:00' },
      wednesday: { open: '06:00', close: '22:00' },
      thursday: { open: '06:00', close: '22:00' },
      friday: { open: '07:00', close: '21:00' },
      saturday: { open: '07:00', close: '22:00' },
      sunday: { open: '06:00', close: '22:00' }
    },
    cancellationPolicy: 'FLEXIBLE',
    rating: 4.7,
    reviewCount: 21,
    status: 'ACTIVE',
    createdAt: '2026-03-01T12:00:00.000Z',
    updatedAt: '2026-09-15T09:00:00.000Z'
  },
  {
    listingId: 'listing_04',
    hostId: 'host_demo_3',
    title: 'Karwan Bazar Metro & Panthapath Deck',
    description: 'Prime Central Dhaka parking 3 mins walk from Karwan Bazar MRT-6 Station and Bashundhara City Shopping Complex. Perfect for office commuters and shoppers.',
    address: 'Panthapath Road, Karwan Bazar, Dhaka 1215',
    area: 'Karwan Bazar',
    city: 'Dhaka',
    latitude: 23.7508,
    longitude: 90.3910,
    parkingType: 'COMMERCIAL',
    capacity: 6,
    vehicleTypes: ['CAR', 'SUV', 'BIKE', 'EV'],
    pricePerHour: 100,
    pricePerDay: 700,
    monthlyPrice: 9500,
    amenities: ['covered', 'cctv', 'security', 'lighting', 'accessible', '24x7'],
    photos: [
      'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=1200&q=80'
    ],
    availability: {
      monday: { open: '05:30', close: '23:30' },
      tuesday: { open: '05:30', close: '23:30' },
      wednesday: { open: '05:30', close: '23:30' },
      thursday: { open: '05:30', close: '23:30' },
      friday: { open: '06:00', close: '23:00' },
      saturday: { open: '06:00', close: '23:59' },
      sunday: { open: '05:30', close: '23:30' }
    },
    cancellationPolicy: 'MODERATE',
    rating: 4.9,
    reviewCount: 54,
    status: 'ACTIVE',
    createdAt: '2026-01-10T10:00:00.000Z',
    updatedAt: '2026-09-18T15:00:00.000Z'
  },
  {
    listingId: 'listing_05',
    hostId: 'host_demo_4',
    title: 'Bashundhara R/A NSU & Jamuna Gate Deck',
    description: 'Spacious basement parking slot steps from North South University and Jamuna Future Park. Security barrier access, numbered bays, EV chargers, and covered shade.',
    address: 'Block B, Bashundhara R/A, Dhaka 1229',
    area: 'Bashundhara R/A',
    city: 'Dhaka',
    latitude: 23.8151,
    longitude: 90.4255,
    parkingType: 'COVERED',
    capacity: 8,
    vehicleTypes: ['CAR', 'SUV', 'BIKE', 'EV'],
    pricePerHour: 70,
    pricePerDay: 480,
    monthlyPrice: 7000,
    amenities: ['covered', 'cctv', 'security', 'lighting', 'evCharging', '24x7'],
    photos: [
      'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=1200&q=80'
    ],
    availability: {
      monday: { open: '06:00', close: '22:00' },
      tuesday: { open: '06:00', close: '22:00' },
      wednesday: { open: '06:00', close: '22:00' },
      thursday: { open: '06:00', close: '22:00' },
      friday: { open: '08:00', close: '20:00' },
      saturday: { open: '08:00', close: '20:00' },
      sunday: { open: '06:00', close: '22:00' }
    },
    cancellationPolicy: 'FLEXIBLE',
    rating: 4.6,
    reviewCount: 19,
    status: 'ACTIVE',
    createdAt: '2026-02-05T09:00:00.000Z',
    updatedAt: '2026-09-12T14:10:00.000Z'
  },
  {
    listingId: 'listing_06',
    hostId: 'host_demo_5',
    title: 'Uttara Sector 7 Mascot Plaza Lot',
    description: 'Paved, fenced open lot with 24/7 security booth and bright floodlights. 100 meters from Jashimuddin Avenue and Uttara Metro access. Economical daily rates.',
    address: 'Sonargaon Janapath Road, Sector 7, Uttara, Dhaka 1230',
    area: 'Uttara',
    city: 'Dhaka',
    latitude: 23.8689,
    longitude: 90.4001,
    parkingType: 'OPEN',
    capacity: 10,
    vehicleTypes: ['CAR', 'SUV', 'BIKE', 'TRUCK'],
    pricePerHour: 60,
    pricePerDay: 400,
    monthlyPrice: 5500,
    amenities: ['cctv', 'security', 'lighting', '24x7'],
    photos: [
      'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=1200&q=80'
    ],
    availability: {
      monday: { open: '00:00', close: '23:59' },
      tuesday: { open: '00:00', close: '23:59' },
      wednesday: { open: '00:00', close: '23:59' },
      thursday: { open: '00:00', close: '23:59' },
      friday: { open: '00:00', close: '23:59' },
      saturday: { open: '00:00', close: '23:59' },
      sunday: { open: '00:00', close: '23:59' }
    },
    cancellationPolicy: 'FLEXIBLE',
    rating: 4.5,
    reviewCount: 16,
    status: 'ACTIVE',
    createdAt: '2026-03-20T07:00:00.000Z',
    updatedAt: '2026-09-10T12:00:00.000Z'
  },
  {
    listingId: 'listing_07',
    hostId: 'host_demo_1',
    title: 'Motijheel C/A Shapla Chattar Bay',
    description: 'Convenient commercial spot right beside Dilkusha banking district and Motijheel MRT-6 station. Ideal for office commuters.',
    address: 'Dilkusha Commercial Area, Motijheel, Dhaka 1000',
    area: 'Motijheel',
    city: 'Dhaka',
    latitude: 23.7302,
    longitude: 90.4184,
    parkingType: 'COVERED',
    capacity: 3,
    vehicleTypes: ['CAR', 'SUV', 'BIKE'],
    pricePerHour: 70,
    pricePerDay: 500,
    monthlyPrice: 7500,
    amenities: ['covered', 'cctv', 'lighting', '24x7'],
    photos: [
      'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=1200&q=80'
    ],
    availability: {
      monday: { open: '06:00', close: '23:00' },
      tuesday: { open: '06:00', close: '23:00' },
      wednesday: { open: '06:00', close: '23:00' },
      thursday: { open: '06:00', close: '23:00' },
      friday: { open: '07:00', close: '22:00' },
      saturday: { open: '07:00', close: '22:00' },
      sunday: { open: '06:00', close: '23:00' }
    },
    cancellationPolicy: 'MODERATE',
    rating: 4.6,
    reviewCount: 14,
    status: 'ACTIVE',
    createdAt: '2026-04-02T11:00:00.000Z',
    updatedAt: '2026-09-16T18:00:00.000Z'
  }
];

export const DEMO_BOOKINGS: Booking[] = [
  {
    bookingId: 'booking_active101',
    listingId: 'listing_01',
    listingTitle: 'Police Plaza Proximity Covered Bay',
    listingAddress: 'House 14, Road 144, Gulshan 1, Dhaka 1212',
    listingArea: 'Gulshan',
    hostId: 'host_demo_1',
    hostName: 'Mahmud Hasan',
    driverId: 'driver_demo_1',
    driverName: 'Tanvir Ahmed',
    vehicleId: 'veh_01',
    vehicleNumber: 'DHAKA METRO-GA-35-4821',
    vehicleModel: 'Toyota Premio',
    startTime: '2026-11-21T09:00:00.000Z',
    endTime: '2026-11-21T13:00:00.000Z',
    durationHours: 4,
    baseAmount: 320,
    platformFee: 32,
    tax: 0,
    totalAmount: 352,
    hostEarnings: 288,
    paymentStatus: 'PAID',
    bookingStatus: 'ACTIVE',
    qrData: 'PARKKARO-AUTH:booking_active101:listing_01:driver_demo_1:ACTIVE',
    qrVerificationCode: 'PK-9942',
    createdAt: '2026-11-20T14:30:00.000Z',
    updatedAt: '2026-11-21T09:05:00.000Z'
  },
  {
    bookingId: 'booking_upcoming102',
    listingId: 'listing_02',
    listingTitle: 'Banani Road 11 Private Garage',
    listingAddress: 'House 42, Road 11, Block F, Banani, Dhaka 1213',
    listingArea: 'Banani',
    hostId: 'host_demo_1',
    hostName: 'Mahmud Hasan',
    driverId: 'driver_demo_1',
    driverName: 'Tanvir Ahmed',
    vehicleId: 'veh_02',
    vehicleNumber: 'DHAKA METRO-GHA-18-9012',
    vehicleModel: 'BYD Atto 3',
    startTime: '2026-11-25T11:00:00.000Z',
    endTime: '2026-11-25T15:00:00.000Z',
    durationHours: 4,
    baseAmount: 440,
    platformFee: 44,
    tax: 0,
    totalAmount: 484,
    hostEarnings: 396,
    paymentStatus: 'PAID',
    bookingStatus: 'CONFIRMED',
    qrData: 'PARKKARO-AUTH:booking_upcoming102:listing_02:driver_demo_1:CONFIRMED',
    qrVerificationCode: 'BN-4819',
    createdAt: '2026-11-20T16:00:00.000Z',
    updatedAt: '2026-11-20T16:00:00.000Z'
  },
  {
    bookingId: 'booking_past103',
    listingId: 'listing_04',
    listingTitle: 'Karwan Bazar Metro & Panthapath Deck',
    listingAddress: 'Panthapath Road, Karwan Bazar, Dhaka 1215',
    listingArea: 'Karwan Bazar',
    hostId: 'host_demo_3',
    hostName: 'Karim Uddin',
    driverId: 'driver_demo_1',
    driverName: 'Tanvir Ahmed',
    vehicleId: 'veh_01',
    vehicleNumber: 'DHAKA METRO-GA-35-4821',
    vehicleModel: 'Toyota Premio',
    startTime: '2026-11-15T14:00:00.000Z',
    endTime: '2026-11-15T17:00:00.000Z',
    durationHours: 3,
    baseAmount: 300,
    platformFee: 30,
    tax: 0,
    totalAmount: 330,
    hostEarnings: 270,
    paymentStatus: 'PAID',
    bookingStatus: 'COMPLETED',
    qrData: 'PARKKARO-AUTH:booking_past103:listing_04:driver_demo_1:COMPLETED',
    qrVerificationCode: 'KB-1102',
    createdAt: '2026-11-14T19:20:00.000Z',
    updatedAt: '2026-11-15T17:05:00.000Z'
  }
];

export const DEMO_REVIEWS: Review[] = [
  {
    reviewId: 'rev_01',
    listingId: 'listing_01',
    bookingId: 'booking_past103',
    userId: 'driver_demo_1',
    userName: 'Tanvir Ahmed',
    userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
    rating: 5,
    comment: 'Super easy parking experience right opposite Police Plaza. Security guard was attentive and the QR scan was instantaneous!',
    createdAt: '2026-11-15T18:30:00.000Z'
  },
  {
    reviewId: 'rev_02',
    listingId: 'listing_01',
    bookingId: 'booking_prev99',
    userId: 'driver_demo_2',
    userName: 'Nusrat Jahan',
    userAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80',
    rating: 5,
    comment: 'Spacious bays with clear signs. Very safe basement in Gulshan even late at night.',
    createdAt: '2026-11-12T20:15:00.000Z'
  },
  {
    reviewId: 'rev_03',
    listingId: 'listing_02',
    bookingId: 'booking_prev88',
    userId: 'driver_demo_3',
    userName: 'Rafiq Islam',
    userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
    rating: 5,
    comment: 'Saved me 45 minutes circling Banani Road 11 on a Thursday evening. Host Mahmud was very helpful.',
    createdAt: '2026-11-10T11:45:00.000Z'
  }
];

export const DEMO_NOTIFICATIONS: NotificationItem[] = [
  {
    notificationId: 'notif_01',
    type: 'BOOKING_CONFIRMED',
    title: 'Booking Confirmed!',
    message: 'Your slot at Police Plaza Proximity Covered Bay is booked for today.',
    data: { bookingId: 'booking_active101', listingId: 'listing_01' },
    read: false,
    createdAt: '2026-11-20T14:30:00.000Z'
  },
  {
    notificationId: 'notif_02',
    type: 'BOOKING_UPCOMING',
    title: 'Upcoming Reservation',
    message: 'Reminder: Reservation at Banani Road 11 Private Garage begins at 11:00 AM.',
    data: { bookingId: 'booking_upcoming102', listingId: 'listing_02' },
    read: false,
    createdAt: '2026-11-20T16:00:00.000Z'
  },
  {
    notificationId: 'notif_03',
    type: 'PAYMENT_UPDATE',
    title: 'Payment Successful (৳352)',
    message: 'Receipt issued for booking PK-9942. View details in your bookings page.',
    data: { bookingId: 'booking_active101' },
    read: true,
    createdAt: '2026-11-20T14:31:00.000Z'
  }
];

export const DEMO_CONVERSATIONS: Conversation[] = [
  {
    conversationId: 'conv_01',
    participants: ['driver_demo_1', 'host_demo_1'],
    participantNames: {
      driver_demo_1: 'Tanvir Ahmed',
      host_demo_1: 'Mahmud Hasan'
    },
    listingId: 'listing_01',
    listingTitle: 'Police Plaza Proximity Covered Bay',
    lastMessageAt: '2026-11-20T15:10:00.000Z',
    lastMessagePreview: 'Yes, the security guard will direct you to slot B-4!',
    unreadCount: 1,
    createdAt: '2026-11-20T14:45:00.000Z'
  }
];

export const DEMO_MESSAGES: Record<string, ChatMessage[]> = {
  conv_01: [
    {
      messageId: 'msg_01',
      conversationId: 'conv_01',
      senderId: 'driver_demo_1',
      senderName: 'Tanvir Ahmed',
      content: 'Hello Mahmud bhai, should I inform the security guard when entering the basement gate?',
      createdAt: '2026-11-20T14:50:00.000Z'
    },
    {
      messageId: 'msg_02',
      conversationId: 'conv_01',
      senderId: 'host_demo_1',
      senderName: 'Mahmud Hasan',
      content: 'Yes, just show the ParkKaro QR code or mention code PK-9942 and they will open the gate right away!',
      createdAt: '2026-11-20T15:05:00.000Z'
    },
    {
      messageId: 'msg_03',
      conversationId: 'conv_01',
      senderId: 'host_demo_1',
      senderName: 'Mahmud Hasan',
      content: 'Yes, the security guard will direct you to slot B-4!',
      createdAt: '2026-11-20T15:10:00.000Z'
    }
  ]
};

export const DEMO_FAVORITES: string[] = ['listing_01', 'listing_04'];