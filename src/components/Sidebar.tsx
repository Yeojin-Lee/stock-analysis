import React from 'react';

interface SidebarProps {
    onSelect: (ticker: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onSelect }) => {
    return (
        <aside className="w-64 bg-gray-800 border-r border-gray-700 hidden md:block">
            <div className="p-4">
                <h2 className="text-xl font-bold mb-4 text-blue-400">관심 종목</h2>
                <ul className="space-y-2">
                    <li
                        onClick={() => onSelect('005930.KS')}
                        className="p-2 bg-gray-700 rounded cursor-pointer hover:bg-gray-600 transition-colors"
                    >
                        <div className="font-semibold">삼성전자</div>
                        <div className="text-sm text-gray-400">005930.KS</div>
                    </li>
                    <li
                        onClick={() => onSelect('000660.KS')}
                        className="p-2 hover:bg-gray-700 rounded cursor-pointer transition-colors"
                    >
                        <div className="font-semibold">SK하이닉스</div>
                        <div className="text-sm text-gray-400">000660.KS</div>
                    </li>
                    <li
                        onClick={() => onSelect('AAPL')}
                        className="p-2 hover:bg-gray-700 rounded cursor-pointer transition-colors"
                    >
                        <div className="font-semibold">Apple</div>
                        <div className="text-sm text-gray-400">AAPL</div>
                    </li>
                    <li
                        onClick={() => onSelect('TSLA')}
                        className="p-2 hover:bg-gray-700 rounded cursor-pointer transition-colors"
                    >
                        <div className="font-semibold">Tesla</div>
                        <div className="text-sm text-gray-400">TSLA</div>
                    </li>
                </ul>
            </div>
        </aside>
    );
};

export default Sidebar;
