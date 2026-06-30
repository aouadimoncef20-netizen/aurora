import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import VideoCard from '../../components/VideoCard';

const mockVideo = {
  id: 1,
  title: 'Test Video Title',
  channel: 'TestChannel',
  channelAvatar: 'TC',
  channelId: 'testchannel',
  views: '1.5K',
  timestamp: '3 days ago',
  duration: '10:30',
  thumbnail: 'https://picsum.photos/seed/test/320/180',
  category: 'Technology',
  verified: true,
};

// Mock AppContext for VideoCard
jest.mock('../../context/AppContext', () => ({
  useApp: () => ({
    navigateToChannel: jest.fn(),
  }),
}));

describe('VideoCard', () => {
  test('renders video title', () => {
    render(
      <MemoryRouter>
        <VideoCard video={mockVideo} />
      </MemoryRouter>
    );
    expect(screen.getByText('Test Video Title')).toBeInTheDocument();
  });

  test('renders channel name', () => {
    render(
      <MemoryRouter>
        <VideoCard video={mockVideo} />
      </MemoryRouter>
    );
    expect(screen.getByText('TestChannel')).toBeInTheDocument();
  });

  test('renders views', () => {
    render(
      <MemoryRouter>
        <VideoCard video={mockVideo} />
      </MemoryRouter>
    );
    expect(screen.getByText('1.5K')).toBeInTheDocument();
  });

  test('renders duration', () => {
    render(
      <MemoryRouter>
        <VideoCard video={mockVideo} />
      </MemoryRouter>
    );
    expect(screen.getByText('10:30')).toBeInTheDocument();
  });
});
