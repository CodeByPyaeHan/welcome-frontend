// Mock data for demonstration - Replace with actual API calls

export const mockEvent = {
  id: 1,
  votingStartTime: '2025-01-15T09:00',
  votingEndTime: '2025-01-15T17:00',
};

export const mockTitles = [
  { id: 1, name: 'Mr. Fresher' },
  { id: 2, name: 'Miss Fresher' },
  { id: 3, name: 'Best Dancer' },
  { id: 4, name: 'Best Singer' },
];

export const mockCandidates = [
  {
    id: 1,
    candidateNo: 'C001',
    name: 'John Doe',
    gender: 'Male',
    titleId: 1,
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop',
  },
  {
    id: 2,
    candidateNo: 'C002',
    name: 'Jane Smith',
    gender: 'Female',
    titleId: 2,
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
  },
];

export const mockUsers = [
  {
    id: 1,
    no: 1,
    name: 'Alice Johnson',
    phone: '09100000001',
    status: 'Voted',
  },
  {
    id: 2,
    no: 2,
    name: 'Bob Smith',
    phone: '09100000002',
    status: 'Not Voted',
  },
];

export const mockGuests = [
  {
    id: 1,
    no: 1,
    username: 'guest001',
    passcode: 'ABC123',
    status: 'Voted',
  },
];

export const mockResults = [
  {
    titleId: 1,
    titleName: 'Mr. Fresher',
    candidates: [
      { id: 1, no: 1, name: 'John Doe', votingCount: 145 },
    ],
  },
];
