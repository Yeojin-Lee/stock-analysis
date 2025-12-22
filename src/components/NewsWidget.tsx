import React, { useEffect, useState } from 'react';
import { fetchStockNews, type NewsItem } from '../api/stockService';

interface NewsWidgetProps {
    ticker: string;
}

const NewsWidget: React.FC<NewsWidgetProps> = ({ ticker }) => {
    const [news, setNews] = useState<NewsItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadNews = async () => {
            setLoading(true);
            const data = await fetchStockNews(ticker);
            setNews(data.slice(0, 5)); // Show top 5
            setLoading(false);
        };
        loadNews();
    }, [ticker]);

    if (loading) {
        return (
            <div className="bg-gray-800 p-6 rounded-lg shadow-lg h-96 overflow-hidden">
                <h3 className="text-lg font-semibold mb-4 text-gray-300">Latest News</h3>
                <div className="space-y-4 animate-pulse">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="flex gap-4">
                            <div className="w-16 h-16 bg-gray-700 rounded"></div>
                            <div className="flex-1 space-y-2">
                                <div className="h-4 bg-gray-700 rounded w-3/4"></div>
                                <div className="h-3 bg-gray-700 rounded w-1/2"></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (news.length === 0) {
        return (
            <div className="bg-gray-800 p-6 rounded-lg shadow-lg h-96">
                <h3 className="text-lg font-semibold mb-4 text-gray-300">Latest News</h3>
                <div className="text-gray-500 text-center mt-20">
                    <div className="text-4xl mb-4">📰</div>
                    <div>관련 뉴스를 찾을 수 없습니다.</div>
                    <div className="text-sm mt-2">다른 종목을 검색해보세요.</div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg h-96 overflow-y-auto custom-scrollbar">
            <h3 className="text-lg font-semibold mb-4 text-gray-300 sticky top-0 bg-gray-800 pb-2 border-b border-gray-700">
                Latest News
            </h3>
            <div className="space-y-4">
                {news.map((item) => (
                    <a
                        key={item.uuid}
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block group"
                    >
                        <div className="flex gap-4 p-2 rounded hover:bg-gray-700 transition-colors">
                            {item.thumbnail?.resolutions?.[0]?.url ? (
                                <img
                                    src={item.thumbnail.resolutions[0].url}
                                    alt="News thumbnail"
                                    className="w-16 h-16 object-cover rounded"
                                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                                />
                            ) : (
                                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded flex items-center justify-center text-white text-2xl">
                                    📰
                                </div>
                            )}
                            <div className="flex-1">
                                <h4 className="text-sm font-medium text-blue-300 group-hover:text-blue-400 line-clamp-2">
                                    {item.title}
                                </h4>
                                <div className="text-xs text-gray-500 mt-1 flex justify-between">
                                    <span>{item.publisher}</span>
                                    <span>{new Date(item.providerPublishTime * 1000).toLocaleDateString()}</span>
                                </div>
                            </div>
                        </div>
                    </a>
                ))}
            </div>
        </div>
    );
};

export default NewsWidget;
