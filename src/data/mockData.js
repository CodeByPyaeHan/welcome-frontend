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
  {
    id: 3,
    candidateNo: 'C003',
    name: 'Mike Johnson',
    gender: 'Male',
    titleId: 3,
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
  },
  {
    id: 4,
    candidateNo: 'C004',
    name: 'Emily Davis',
    gender: 'Female',
    titleId: 4,
    image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop',
  },
  {
    id: 5,
    candidateNo: 'C005',
    name: 'David Wilson',
    gender: 'Male',
    titleId: 1,
    image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop',
  },
  {
    id: 6,
    candidateNo: 'C006',
    name: 'Sarah Brown',
    gender: 'Female',
    titleId: 2,
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop',
  },
];

export const mockUsers = [
  {
    id: 1,
    no: 1,
    name: 'Alice Johnson',
    gmail: 'alice.johnson@example.com',
    status: 'Voted',
  },
  {
    id: 2,
    no: 2,
    name: 'Bob Smith',
    gmail: 'bob.smith@example.com',
    status: 'Not Voted',
  },
  {
    id: 3,
    no: 3,
    name: 'Charlie Brown',
    gmail: 'charlie.brown@example.com',
    status: 'Voted',
  },
  {
    id: 4,
    no: 4,
    name: 'Diana Prince',
    gmail: 'diana.prince@example.com',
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
  {
    id: 2,
    no: 2,
    username: 'guest002',
    passcode: 'DEF456',
    status: 'Not Voted',
  },
  {
    id: 3,
    no: 3,
    username: 'guest003',
    passcode: 'GHI789',
    status: 'Voted',
  },
];

export const mockResults = [
  {
    titleId: 1,
    titleName: 'Mr. Fresher',
    candidates: [
      { id: 1, no: 1, name: 'John Doe', votingCount: 145 },
      { id: 5, no: 2, name: 'David Wilson', votingCount: 112 },
    ],
  },
  {
    titleId: 2,
    titleName: 'Miss Fresher',
    candidates: [
      { id: 2, no: 1, name: 'Jane Smith', votingCount: 178 },
      { id: 6, no: 2, name: 'Sarah Brown', votingCount: 132 },
    ],
  },
  {
    titleId: 3,
    titleName: 'Best Dancer',
    candidates: [
      { id: 3, no: 1, name: 'Mike Johnson', votingCount: 98 },
    ],
  },
  {
    titleId: 4,
    titleName: 'Best Singer',
    candidates: [
      { id: 4, no: 1, name: 'Emily Davis', votingCount: 165 },
    ],
  },
];
