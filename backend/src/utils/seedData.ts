import 'dotenv/config';
import mongoose from 'mongoose';
import path from 'path';
import { User } from '../models/User.model.js';
import { Resource } from '../models/Resource.model.js';
import { University } from '../models/University.model.js';
import { connectDB } from '../config/database.js';

export async function ensureDemoSeedData(): Promise<void> {
  const defaultUniCode = 'UNI-SWARNIM-2026';
  const defaultUniName = 'Swarnim Startup & Innovation University';

  let admin = await User.findOne({ email: 'admin@resourcehub.edu' });
  if (!admin) {
    admin = await User.create({
      name: 'ResourceHub Admin',
      email: 'admin@resourcehub.edu',
      password: 'Admin@1234',
      role: 'ADMIN',
      department: 'Administration',
      studentOrEmployeeId: 'ADMIN-001',
      universityCode: defaultUniCode,
      universityName: defaultUniName,
      accountStatus: 'ACTIVE',
    });
    console.log('Seeded demo admin: admin@resourcehub.edu');
  }

  const existingUni = await University.findOne({ code: defaultUniCode });
  if (!existingUni) {
    await University.create({
      code: defaultUniCode,
      name: defaultUniName,
      adminId: admin._id,
      adminName: admin.name,
      adminEmail: admin.email,
    });
    console.log(`Seeded default university: ${defaultUniName} (${defaultUniCode})`);
  }

  const user = await User.findOne({ email: 'alex.morgan@campus.edu' });
  if (!user) {
    await User.create({
      name: 'Alex Morgan',
      email: 'alex.morgan@campus.edu',
      password: 'User@1234',
      role: 'USER',
      department: 'Computer Science & Engineering',
      studentOrEmployeeId: 'CS-2024-8831',
      universityCode: defaultUniCode,
      universityName: defaultUniName,
      accountStatus: 'ACTIVE',
    });
    console.log('Seeded demo user: alex.morgan@campus.edu');
  }

  const demoResourceCount = await Resource.countDocuments({ universityCode: defaultUniCode });
  if (demoResourceCount === 0) {
      const sampleResources = [
        {
          name: 'Canon EOS 5D Mark IV',
          description: 'Professional full-frame DSLR camera ideal for photography and videography projects.',
          category: 'Cameras',
          images: ['https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80'],
          location: 'Media Lab, Building A, Room 101',
          totalQuantity: 10,
          damagedQuantity: 1,
          missingQuantity: 0,
          maintenanceQuantity: 0,
          isActive: true,
          features: ['4K Video', '30.4MP Sensor', 'Dual Pixel AF', 'Wi-Fi & GPS'],
          specifications: [
            { key: 'Sensor', value: '30.4 Megapixel Full-Frame CMOS' },
            { key: 'Video', value: '4K 30fps, Full HD 120fps' },
            { key: 'Battery Life', value: 'Approx. 900 shots per charge' },
          ],
          usageInstructions: [
            'Handle with care. Always use neck strap.',
            'Return with all accessories (lens cap, battery, charger).',
            'Report any damage immediately.',
          ],
          requiresApproval: true,
          maxDurationHours: 48,
        },
        {
          name: 'MacBook Pro 14-inch M3',
          description: 'High-performance laptop with Apple M3 chip for coding, design, and multimedia projects.',
          category: 'Laptops',
          images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80'],
          location: 'IT Lab, Building B, Room 205',
          totalQuantity: 15,
          damagedQuantity: 0,
          missingQuantity: 0,
          maintenanceQuantity: 1,
          isActive: true,
          features: ['Apple M3 Chip', '18GB RAM', '512GB SSD', 'Liquid Retina XDR Display'],
          specifications: [
            { key: 'Processor', value: 'Apple M3 (8-core CPU, 10-core GPU)' },
            { key: 'Memory', value: '18GB Unified Memory' },
            { key: 'Storage', value: '512GB SSD' },
          ],
          usageInstructions: [
            'Log out of your account before returning.',
            'Do not install permanent software.',
            'Return charger with the laptop.',
          ],
          requiresApproval: true,
          maxDurationHours: 72,
        },
        {
          name: 'Epson PowerLite 2250U Projector',
          description: 'Full HD wireless projector for presentations, lectures, and events.',
          category: 'Projectors',
          images: ['https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80'],
          location: 'AV Storage, Building C, Room 001',
          totalQuantity: 8,
          damagedQuantity: 0,
          missingQuantity: 0,
          maintenanceQuantity: 0,
          isActive: true,
          features: ['1920x1200 Resolution', '5000 Lumens', 'Wireless Connectivity', 'HDMI & VGA'],
          specifications: [
            { key: 'Resolution', value: 'WUXGA (1920x1200)' },
            { key: 'Brightness', value: '5000 Lumens' },
            { key: 'Lamp Life', value: 'Up to 10,000 hours (Eco Mode)' },
          ],
          usageInstructions: [
            'Allow 5 minutes warm-up before use.',
            'Allow to cool down before packing.',
            'Return all cables and remote.',
          ],
          requiresApproval: true,
          maxDurationHours: 12,
        },
        {
          name: 'Conference Room Alpha',
          description: 'Fully equipped meeting room for group discussions, seminars, and presentations. Capacity: 20 persons.',
          category: 'Meeting Rooms',
          images: ['https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80'],
          location: 'Admin Block, Building D, Room 301',
          totalQuantity: 1,
          damagedQuantity: 0,
          missingQuantity: 0,
          maintenanceQuantity: 0,
          isActive: true,
          features: ['20-Person Capacity', 'Projector & Screen', 'Video Conferencing', 'Whiteboard'],
          specifications: [
            { key: 'Capacity', value: '20 persons' },
            { key: 'Equipment', value: 'Projector, Whiteboard, Video conferencing system' },
            { key: 'Duration', value: 'Max 8 hours per booking' },
          ],
          usageInstructions: [
            'Book at least 24 hours in advance.',
            'Leave the room clean and tidy.',
            'Report equipment issues to admin.',
          ],
          requiresApproval: true,
          maxDurationHours: 8,
        },
        {
          name: 'Digital Oscilloscope Rigol DS1054Z',
          description: 'Four-channel digital oscilloscope for electronics lab experiments and circuit analysis.',
          category: 'Laboratory Equipment',
          images: ['https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80'],
          location: 'Electronics Lab, Engineering Block, Room 102',
          totalQuantity: 6,
          damagedQuantity: 0,
          missingQuantity: 0,
          maintenanceQuantity: 0,
          isActive: true,
          features: ['4 Channels', '50 MHz Bandwidth', '1 GSa/s Sample Rate', 'USB Storage'],
          specifications: [
            { key: 'Bandwidth', value: '50 MHz (upgradeable to 100 MHz)' },
            { key: 'Sample Rate', value: '1 GSa/s' },
            { key: 'Channels', value: '4 analog channels' },
          ],
          usageInstructions: [
            'Handle probes carefully.',
            'Zero out settings before returning.',
            'Do not exceed maximum input voltage.',
          ],
          requiresApproval: true,
          maxDurationHours: 8,
        },
        {
          name: 'Basketball (Official Size)',
          description: 'Official size basketball for practice and matches on the indoor/outdoor court.',
          category: 'Sports Equipment',
          images: ['https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80'],
          location: 'Sports Complex, Main Block',
          totalQuantity: 20,
          damagedQuantity: 2,
          missingQuantity: 1,
          maintenanceQuantity: 0,
          isActive: true,
          features: ['Official Size 7', 'Indoor/Outdoor Use', 'Rubber Composite'],
          specifications: [
            { key: 'Size', value: 'Size 7 (Official)' },
            { key: 'Material', value: 'Rubber composite' },
          ],
          usageInstructions: [
            'Return in proper condition.',
            'Do not use on rough surfaces.',
          ],
          requiresApproval: false,
          maxDurationHours: 4,
        },
      ];
      await Resource.insertMany(
        sampleResources.map((r) => ({
          ...r,
          universityCode: defaultUniCode,
          universityName: defaultUniName,
        }))
      );
      console.log('Sample demo resources created.');
  } else {
    const fallbackImagesByCategory: Record<string, string> = {
      Cameras: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
      Laptops: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
      Projectors: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80',
      'Meeting Rooms': 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80',
      'Laboratory Equipment': 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
      'Sports Equipment': 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80',
    };
    await Promise.all(
      Object.entries(fallbackImagesByCategory).map(([category, imgUrl]) =>
        Resource.updateMany(
          {
            universityCode: defaultUniCode,
            category,
            $or: [{ images: { $exists: false } }, { images: { $size: 0 } }],
          },
          { $set: { images: [imgUrl] } }
        )
      )
    );
  }
}

async function runCliSeed() {
  try {
    await connectDB();
    console.log('Connected to MongoDB. Starting seed...');
    await ensureDemoSeedData();
    console.log('\nSeed completed successfully!');
    console.log('Admin login: admin@resourcehub.edu / Admin@1234');
    console.log('User login:  alex.morgan@campus.edu / User@1234');
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

const invokedFile = process.argv[1] ? path.basename(process.argv[1]) : '';
if (invokedFile === 'seedData.ts' || invokedFile === 'seedData.js') {
  runCliSeed();
}
