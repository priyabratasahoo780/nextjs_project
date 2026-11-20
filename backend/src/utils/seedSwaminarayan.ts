import 'dotenv/config';
import { connectDB } from '../config/database.js';
import { Resource } from '../models/Resource.model.js';

async function seedSwaminarayan() {
  await connectDB();
  const uniCode = 'UNI-SWAMINARAYAN-9189';
  const uniName = 'Swaminarayan University';

  const items = [
    {
      name: 'DSLR Camera',
      description: 'Professional Canon full-frame DSLR camera with 24-105mm f/4L lens, high resolution sensor and 4K recording.',
      category: 'Cameras',
      images: ['https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80'],
      location: 'Media Lab, Block B',
      totalQuantity: 10,
      damagedQuantity: 0,
      missingQuantity: 0,
      maintenanceQuantity: 0,
      usableQuantity: 5, // 5 / 10 available
      isActive: true,
      features: ['24-105mm f/4L Lens', '4K Video Recording', 'High-Speed Dual AF', 'Dual SD Slots'],
      specifications: [{ key: 'Sensor', value: '30.4MP Full Frame' }, { key: 'Mount', value: 'EF Mount' }],
      usageInstructions: ['Pack all accessories after session.', 'Keep neck strap attached during use.'],
      universityCode: uniCode,
      universityName: uniName,
      requiresApproval: true,
      maxDurationHours: 8,
    },
    {
      name: 'Laptop (Dell)',
      description: 'Dell XPS 15 high-performance workstation equipped with Intel Core i7, 32GB RAM, RTX GPU, and fast SSD.',
      category: 'Laptops',
      images: ['https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80'],
      location: 'IT Lab, Block A',
      totalQuantity: 15,
      damagedQuantity: 0,
      missingQuantity: 0,
      maintenanceQuantity: 0,
      usableQuantity: 12, // 12 / 15 available
      isActive: true,
      features: ['Intel Core i7 13th Gen', '32GB DDR5 RAM', 'NVIDIA RTX 4060', '1TB NVMe SSD'],
      specifications: [{ key: 'OS', value: 'Windows 11 Pro / Ubuntu' }, { key: 'RAM', value: '32GB' }],
      usageInstructions: ['Backup project work before return.', 'Keep charger cable in the pouch.'],
      universityCode: uniCode,
      universityName: uniName,
      requiresApproval: false,
      maxDurationHours: 12,
    },
    {
      name: 'Projector',
      description: 'High-definition digital classroom and auditorium projector with 4500 lumens brightness and HDMI/wireless support.',
      category: 'Projectors',
      images: ['https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80'],
      location: 'Seminar Hall',
      totalQuantity: 10,
      damagedQuantity: 0,
      missingQuantity: 0,
      maintenanceQuantity: 0,
      usableQuantity: 8, // 8 / 10 available
      isActive: true,
      features: ['4500 Lumens', '1080p Native Resolution', 'HDMI 2.1 & Wireless Cast', 'Built-in 10W Speaker'],
      specifications: [{ key: 'Resolution', value: 'Full HD 1920x1080' }, { key: 'Contrast', value: '15000:1' }],
      usageInstructions: ['Turn off lamp properly before disconnecting power.', 'Do not block ventilation fans.'],
      universityCode: uniCode,
      universityName: uniName,
      requiresApproval: true,
      maxDurationHours: 6,
    },
    {
      name: 'Meeting Room A',
      description: 'Modern executive conference and meeting space equipped with Smart TV, video conferencing bar, and seating for 12.',
      category: 'Meeting Rooms',
      images: ['https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80'],
      location: 'Admin Block',
      totalQuantity: 3,
      damagedQuantity: 0,
      missingQuantity: 0,
      maintenanceQuantity: 0,
      usableQuantity: 2, // 2 / 3 available
      isActive: true,
      features: ['Seats 12 People', '4K Presentation Display', 'Poly Studio Video Bar', 'Acoustic Glass Walls'],
      specifications: [{ key: 'Capacity', value: '12 Persons' }, { key: 'Display', value: '75 inch 4K' }],
      usageInstructions: ['Leave room clean after meetings.', 'Switch off display and lights when leaving.'],
      universityCode: uniCode,
      universityName: uniName,
      requiresApproval: true,
      maxDurationHours: 4,
    },
    {
      name: 'Microscope 400x HD',
      description: 'Advanced compound binocular laboratory microscope with LED illumination and high numerical aperture optics.',
      category: 'Laboratory Equipment',
      images: ['https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80'],
      location: 'Science Building - Lab 201',
      totalQuantity: 8,
      damagedQuantity: 0,
      missingQuantity: 0,
      maintenanceQuantity: 1,
      usableQuantity: 5,
      isActive: true,
      features: ['40x to 400x Magnification', 'Coaxial Coarse & Fine Focus', 'LED Variable Illumination'],
      specifications: [{ key: 'Magnification', value: '400x Max' }, { key: 'Eyepiece', value: 'WF10x' }],
      usageInstructions: ['Clean oil immersion lens with optical paper only.', 'Store with dust cover on.'],
      universityCode: uniCode,
      universityName: uniName,
      requiresApproval: true,
      maxDurationHours: 8,
    },
    {
      name: 'Sports Complex Equipment Kit',
      description: 'Multi-sport kit containing official size footballs, basketballs, badminton rackets, and agility training cones.',
      category: 'Sports Equipment',
      images: ['https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80'],
      location: 'Sports Complex Desk',
      totalQuantity: 25,
      damagedQuantity: 0,
      missingQuantity: 0,
      maintenanceQuantity: 1,
      usableQuantity: 14,
      isActive: true,
      features: ['Official Match Size', 'All-Weather Construction', 'Carrying Mesh Bag Included'],
      specifications: [{ key: 'Items', value: 'Balls, Rackets, Cones' }],
      usageInstructions: ['Sign out required with student ID card.', 'Return before 7:00 PM closing.'],
      universityCode: uniCode,
      universityName: uniName,
      requiresApproval: false,
      maxDurationHours: 4,
    },
    {
      name: 'Sony Cinema FX3 Kit',
      description: 'Full-frame cinema camera kit with 24-70mm GM lens, top XLR handle, and dual battery chargers.',
      category: 'Cameras',
      images: ['https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=800&q=80'],
      location: 'Media Lab, Block B',
      totalQuantity: 5,
      damagedQuantity: 0,
      missingQuantity: 0,
      maintenanceQuantity: 1,
      usableQuantity: 2,
      isActive: true,
      features: ['4K 120p', 'Active Fan Cooling', 'Dual Base ISO', 'XLR Handle Unit'],
      specifications: [{ key: 'Sensor', value: '12.1 MP Exmor R' }],
      usageInstructions: ['Faculty authorization required for off-campus loan.'],
      universityCode: uniCode,
      universityName: uniName,
      requiresApproval: true,
      maxDurationHours: 8,
    },
    {
      name: 'Apple MacBook Pro 16"',
      description: 'Apple Silicon M3 Max developer laptop with 36GB unified memory, 1TB SSD, and Liquid Retina XDR screen.',
      category: 'Laptops',
      images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80'],
      location: 'IT Lab, Block A',
      totalQuantity: 10,
      damagedQuantity: 0,
      missingQuantity: 0,
      maintenanceQuantity: 1,
      usableQuantity: 6,
      isActive: true,
      features: ['Apple M3 Max Chip', '36GB Unified Memory', '1TB Superfast SSD', 'MagSafe 3 Port'],
      specifications: [{ key: 'Chip', value: 'M3 Max 14-core' }, { key: 'Display', value: 'Liquid Retina XDR' }],
      usageInstructions: ['Log out of all Apple IDs before handover.'],
      universityCode: uniCode,
      universityName: uniName,
      requiresApproval: false,
      maxDurationHours: 12,
    }
  ];

  for (const item of items) {
    await Resource.findOneAndUpdate(
      { name: item.name, universityCode: uniCode },
      { $set: item },
      { upsert: true, new: true }
    );
  }

  const count = await Resource.countDocuments({ universityCode: uniCode });
  console.log(`Seeded resources for Swaminarayan University! Total count: ${count}`);
  process.exit(0);
}

seedSwaminarayan();
