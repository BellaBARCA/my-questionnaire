import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useTheme } from '../hooks/useTheme';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { FaQrcode, FaRotate, FaEye, FaEyeSlash, FaChevronRight } from 'react-icons/fa';

// 定义问卷选项类型
type SurveyOption = {
  id: string;
  label: string;
};

// 定义问卷响应类型
type SurveyResponse = {
  id: string;
  selectedOption: string;
  freeText: string;
  timestamp: number;
};

// 模拟问卷选项数据
const surveyOptions: SurveyOption[] = [
  { id: 'study', label: '学习问题' },
  { id: 'campus', label: '校园生活' },
  { id: '社团活动', label: '社团活动' },
  { id: 'career', label: '职业规划' },
  { id: 'other', label: '其他问题' },
];

// 图表颜色配置
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function Home() {
  const { theme, toggleTheme } = useTheme();
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [freeText, setFreeText] = useState<string>('');
  const [responses, setResponses] = useState<SurveyResponse[]>([]);
  const [showResults, setShowResults] = useState<boolean>(false);
  const [showQrCode, setShowQrCode] = useState<boolean>(false);
  const [currentUrl, setCurrentUrl] = useState<string>('');
  
  // 加载已有响应数据
  useEffect(() => {
    const savedResponses = localStorage.getItem('surveyResponses');
    if (savedResponses) {
      setResponses(JSON.parse(savedResponses));
    }
    
    // 获取当前页面URL用于生成二维码
    setCurrentUrl(window.location.href);
  }, []);
  
  // 保存响应数据到本地存储
  useEffect(() => {
    if (responses.length > 0) {
      localStorage.setItem('surveyResponses', JSON.stringify(responses));
    }
  }, [responses]);
  
  // 提交问卷处理
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedOption) {
      toast.error('请选择一个问题类型');
      return;
    }
    
    if (!freeText.trim()) {
      toast.error('请填写您的问题或建议');
      return;
    }
    
    // 创建新的响应
    const newResponse: SurveyResponse = {
      id: Date.now().toString(),
      selectedOption,
      freeText: freeText.trim(),
      timestamp: Date.now(),
    };
    
    // 添加到响应列表
    setResponses([...responses, newResponse]);
    
    // 重置表单
    setSelectedOption('');
    setFreeText('');
    
    toast.success('感谢您的反馈！');
  };
  
  // 计算各选项的响应数量
  const calculateStatistics = () => {
    const stats: { [key: string]: number } = {};
    surveyOptions.forEach(option => {
      stats[option.id] = responses.filter(r => r.selectedOption === option.id).length;
    });
    
    return Object.entries(stats).map(([id, count]) => {
      const option = surveyOptions.find(o => o.id === id);
      return {
        name: option?.label || id,
        value: count,
        id
      };
    });
  };
  
  // 获取按选项分组的响应
  const getResponsesByOption = (optionId: string) => {
    return responses.filter(r => r.selectedOption === optionId);
  };
  
  // 格式化时间戳
  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('zh-CN');
  };
  
  // 清空所有响应（仅供测试用）
  const clearAllResponses = () => {
    if (window.confirm('确定要清空所有问卷数据吗？此操作不可恢复。')) {
      setResponses([]);
      localStorage.removeItem('surveyResponses');
      toast.success('所有数据已清空');
    }
  };

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      {/* 顶部导航 */}
      <header className={`sticky top-0 z-10 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-md py-4 px-6 flex justify-between items-center`}>
        <div className="text-xl font-bold">
          <span className="text-blue-500">匿名</span>提问问卷
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setShowQrCode(!showQrCode)}
            className={`p-2 rounded-full ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} transition-colors`}
            aria-label="显示/隐藏二维码"
          >
            <FaQrcode size={20} />
          </button>
          <button 
            onClick={() => setShowResults(!showResults)}
            className={`p-2 rounded-full ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} transition-colors relative`}
            aria-label="显示/隐藏结果"
          >
            {showResults ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
            {responses.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {responses.length}
              </span>
            )}
          </button>
          <button 
            onClick={toggleTheme}
            className={`p-2 rounded-full ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} transition-colors`}
            aria-label="切换主题"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>
      </header>
      
      {/* 主内容区域 */}
      <main className="flex-1 container mx-auto px-4 py-8 max-w-4xl">
        {/* 二维码显示区域 */}
        {showQrCode && (
          <div className={`mb-6 p-4 rounded-lg shadow-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} flex flex-col items-center`}>
            <h3 className="text-lg font-medium mb-3">扫描二维码在手机上填写</h3>
            <div className="p-4 bg-white rounded-lg mb-3">
              <img 
                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(currentUrl)}`} 
                alt="问卷二维码" 
                className="w-48 h-48"
              />
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">请使用手机扫描上方二维码，在移动端填写问卷</p>
          </div>
        )}
        
        {/* 问卷表单或结果展示区域 */}
        {showResults ? (
          // 结果展示区域
          <div className={`rounded-xl shadow-lg overflow-hidden ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-2xl font-bold mb-2">问卷统计结果</h2>
              <p className="text-gray-500 dark:text-gray-400">共收到 {responses.length} 份有效反馈</p>
            </div>
            
            {responses.length > 0 ? (
              <>
                {/* 统计图表 */}
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-medium mb-4">反馈分类统计</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={calculateStatistics()}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {calculateStatistics().map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                
                {/* 按分类展示详细反馈 */}
                <div className="p-6">
                  <h3 className="text-lg font-medium mb-4">详细反馈</h3>
                  
                  {surveyOptions.map((option, index) => {
                    const optionResponses = getResponsesByOption(option.id);
                    if (optionResponses.length === 0) return null;
                    
                    return (
                      <div key={option.id} className={`mb-6 p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                        <div className="flex items-center gap-2 mb-3">
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          />
                          <h4 className="font-medium text-lg">{option.label}</h4>
                          <span className="text-sm text-gray-500 dark:text-gray-400">({optionResponses.length} 条)</span>
                        </div>
                        
                        <div className="space-y-3">
                          {optionResponses.map(response => (
                            <div 
                              key={response.id}
                              className={`p-3 rounded ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-sm`}
                            >
                              <p className="mb-2">{response.freeText}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {formatTimestamp(response.timestamp)}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                {/* 清空数据按钮 */}
                <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end">
                  <button 
                    onClick={clearAllResponses}
                    className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors flex items-center gap-2"
                  >
                    <FaRotate size={16} />
                    清空所有数据
                  </button>
                </div>
              </>
            ) : (
              <div className="p-8 text-center">
                <p className="text-gray-500 dark:text-gray-400">暂无问卷数据</p>
                <button 
                  onClick={() => setShowResults(false)}
                  className="mt-4 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                >
                  返回填写问卷
                </button>
              </div>
            )}
          </div>
        ) : (
          // 问卷表单
          <div className={`rounded-xl shadow-lg overflow-hidden ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-2xl font-bold mb-2">匿名提问问卷</h2>
              <p className="text-gray-500 dark:text-gray-400">请选择问题类型并输入您的问题或建议</p>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* 问题类型选择 */}
              <div className="space-y-2">
                <label className="block text-sm font-medium">
                  问题类型 <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {surveyOptions.map(option => (
                    <label 
                      key={option.id}
                      className={`flex items-center p-3 rounded-lg cursor-pointer transition-all ${
                        selectedOption === option.id 
                          ? 'border-2 border-blue-500 bg-blue-50 dark:bg-blue-900/30' 
                          : `${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-50'} border border-gray-200 dark:border-gray-700`
                      }`}
                    >
                      <input
                        type="radio"
                        name="questionType"
                        value={option.id}
                        checked={selectedOption === option.id}
                        onChange={(e) => setSelectedOption(e.target.value)}
                        className="w-4 h-4 text-blue-500 focus:ring-blue-500 border-gray-300 dark:border-gray-600"
                      />
                      <span className="ml-2">{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>
              
              {/* 自由输入问题 */}
              <div className="space-y-2">
                <label className="block text-sm font-medium">
                  您的问题或建议 <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={freeText}
                  onChange={(e) => setFreeText(e.target.value)}
                  placeholder="请详细描述您的问题或建议..."
                  className={`w-full p-3 rounded-lg border ${
                    theme === 'dark' 
                      ? 'bg-gray-700 border-gray-600 focus:border-blue-500' 
                      : 'border-gray-300 focus:border-blue-500 focus:ring focus:ring-blue-200'
                  } focus:outline-none min-h-[150px] resize-y`}
                  maxLength={500}
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 text-right">
                  {freeText.length}/500 字
                </p>
              </div>
              
              {/* 提交按钮 */}
              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  提交反馈
                  <FaChevronRight size={16} />
                </button>
              </div>
            </form>
            
            {/* 隐私说明 */}
            <div className={`p-4 text-center text-sm ${theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-50 text-gray-600'}`}>
              <i className="fas fa-shield-alt mr-1"></i> 本问卷采用匿名方式收集，所有数据仅用于统计分析
            </div>
          </div>
        )}
      </main>
      
      {/* 页脚 */}
      <footer className={`py-4 ${theme === 'dark' ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-600'}`}>
        <div className="container mx-auto px-4 text-center text-sm">
          © 2026 匿名提问问卷系统 | 保护您的隐私
        </div>
      </footer>
    </div>
  );
}