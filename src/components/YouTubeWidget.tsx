import React from 'react';
import { getTickerDisplayName } from '../utils/tickerUtils';

interface YouTubeWidgetProps {
    ticker: string;
}

const YouTubeWidget: React.FC<YouTubeWidgetProps> = ({ ticker }) => {
    const stockName = getTickerDisplayName(ticker);
    const searchQuery = encodeURIComponent(`${stockName} 주식`);
    const youtubeSearchUrl = `https://www.youtube.com/results?search_query=${searchQuery}`;

    // Mock videos for display (since we don't have YouTube API key)
    const mockVideos = [
        {
            id: '1',
            title: `${stockName} 주가 전망 분석`,
            thumbnail: 'https://via.placeholder.com/320x180/1a1a1a/ffffff?text=YouTube',
            url: youtubeSearchUrl,
        },
        {
            id: '2',
            title: `${stockName} 투자 포인트`,
            thumbnail: 'https://via.placeholder.com/320x180/1a1a1a/ffffff?text=YouTube',
            url: youtubeSearchUrl,
        },
        {
            id: '3',
            title: `${stockName} 최신 뉴스`,
            thumbnail: 'https://via.placeholder.com/320x180/1a1a1a/ffffff?text=YouTube',
            url: youtubeSearchUrl,
        },
    ];

    return (
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-300">
                    📺 관련 유튜브 영상
                </h3>
                <a
                    href={youtubeSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-400 hover:text-blue-300"
                >
                    더보기 →
                </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {mockVideos.map((video) => (
                    <a
                        key={video.id}
                        href={video.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group"
                    >
                        <div className="bg-gray-700 rounded-lg overflow-hidden hover:ring-2 hover:ring-blue-500 transition-all">
                            <div className="relative aspect-video bg-gradient-to-br from-red-600 to-red-800 flex items-center justify-center">
                                <svg
                                    className="w-16 h-16 text-white opacity-80"
                                    fill="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path d="M10 16.5l6-4.5-6-4.5v9zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" />
                                </svg>
                            </div>
                            <div className="p-3">
                                <h4 className="text-sm font-medium text-gray-200 group-hover:text-blue-400 line-clamp-2">
                                    {video.title}
                                </h4>
                            </div>
                        </div>
                    </a>
                ))}
            </div>

            <div className="mt-4 text-xs text-gray-500 text-center">
                클릭하면 YouTube에서 "{stockName}" 관련 영상을 검색합니다
            </div>
        </div>
    );
};

export default YouTubeWidget;
