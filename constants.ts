
import { University, FurnitureItem, Condition, Category } from './types';

export const UNIVERSITIES: University[] = [
  { id: 'stanford', name: 'Stanford University', location: 'Stanford, CA', logo: '🌲' },
  { id: 'mit', name: 'MIT', location: 'Cambridge, MA', logo: '🤖' },
  { id: 'nyu', name: 'NYU', location: 'New York, NY', logo: '🗽' },
  { id: 'ucla', name: 'UCLA', location: 'Los Angeles, CA', logo: '🐻' },
  { id: 'utaustin', name: 'UT Austin', location: 'Austin, TX', logo: '🐂' },
  { id: 'umich', name: 'University of Michigan', location: 'Ann Arbor, MI', logo: '〽️' },
];

export const MOCK_ITEMS: FurnitureItem[] = [
  {
    id: '1',
    universityId: 'stanford',
    userId: 'user1',
    title: 'IKEA Poang Chair',
    description: 'Comfy chair, perfect for reading. Cushions are washable. Graduation sale (aka free)!',
    condition: Condition.GOOD,
    category: Category.SEATING,
    imageUrl: 'https://picsum.photos/400/300?random=1',
    createdAt: Date.now() - 100000,
    ownerName: 'Sarah J.',
    isAvailable: true,
    reusedCount: 1
  },
  {
    id: '2',
    universityId: 'stanford',
    userId: 'user2',
    title: 'Small Study Desk',
    description: 'Compact desk, fits in dorm corners perfectly. A few coffee rings but sturdy.',
    condition: Condition.FAIR,
    category: Category.TABLES,
    imageUrl: 'https://picsum.photos/400/300?random=2',
    createdAt: Date.now() - 200000,
    ownerName: 'Mike T.',
    isAvailable: true,
    reusedCount: 2
  },
  {
    id: '3',
    universityId: 'nyu',
    userId: 'user3',
    title: 'Floor Lamp',
    description: 'Bright LED lamp. Adds great ambiance to the room.',
    condition: Condition.LIKE_NEW,
    category: Category.LIGHTING,
    imageUrl: 'https://picsum.photos/400/300?random=3',
    createdAt: Date.now() - 50000,
    ownerName: 'Alex R.',
    isAvailable: true,
    reusedCount: 0
  },
    {
    id: '4',
    universityId: 'stanford',
    userId: 'user4',
    title: 'Bookshelf (3-tier)',
    description: 'Basic wooden bookshelf. Holds about 50 books.',
    condition: Condition.GOOD,
    category: Category.STORAGE,
    imageUrl: 'https://picsum.photos/400/300?random=4',
    createdAt: Date.now() - 800000,
    ownerName: 'Jessica L.',
    isAvailable: true,
    reusedCount: 1
  },
];
