// src/App.jsx
import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [data, setData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentUrl, setCurrentUrl] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/knowledge_base.json")
      .then((res) => res.json())
      .then((jsonData) => {
        setData(jsonData);
        setLoading(false);
      })
      .catch((err) => {
        console.error("加载索引失败:", err);
        setLoading(false);
      });
  }, []);

  const getFilteredData = () => {
    // ... (之前的排序逻辑保持不变，为了节省篇幅省略，请保留你原有的代码) ...
    if (!searchTerm) return data.slice(0, 100);
    const lowerTerm = searchTerm.toLowerCase();
    const matches = data.filter((item) => {
      return (
        item.word.toLowerCase().includes(lowerTerm) ||
        (item.context && item.context.toLowerCase().includes(lowerTerm))
      );
    });
    matches.sort((a, b) => {
      const wordA = a.word.toLowerCase();
      const wordB = b.word.toLowerCase();
      if (wordA === lowerTerm && wordB !== lowerTerm) return -1;
      if (wordB === lowerTerm && wordA !== lowerTerm) return 1;
      const startsA = wordA.startsWith(lowerTerm);
      const startsB = wordB.startsWith(lowerTerm);
      if (startsA && !startsB) return -1;
      if (startsB && !startsA) return 1;
      return 0;
    });
    return matches.slice(0, 100);
  };

  const filteredData = getFilteredData();

  const handleJump = (item) => {
    const timestamp = new Date().getTime();
    // 手机端点击后，键盘应该自动收起，否则影响体验
    if (window.innerWidth < 768) {
      document.activeElement.blur();
    }
    const url = `/html/${item.filename}?t=${timestamp}#${item.anchor_id}`;
    setCurrentUrl(url);
  };

  // === 【新增】返回列表函数 ===
  const handleBackToList = () => {
    setCurrentUrl(""); // 清空 URL，逻辑上回到列表页
  };

  return (
    // 如果 currentUrl 有值，说明正在阅读，我们在最外层加个 class 方便 CSS 控制
    <div className={`container ${currentUrl ? "reading-mode" : ""}`}>
      {/* 侧边栏 (手机上：阅读时隐藏) */}
      <div className="sidebar">
        <div className="search-box">
          <input
            type="text"
            className="search-input"
            placeholder="搜单词 (如: important)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div className="status-bar">
            {loading ? "索引加载中..." : `共 ${data.length} 个词条`}
          </div>
        </div>

        <ul className="result-list">
          {filteredData.map((item, index) => (
            <li
              key={`${item.filename}-${item.anchor_id}-${index}`}
              className={`result-item ${
                currentUrl.includes("#" + item.anchor_id) ? "active" : ""
              }`}
              onClick={() => handleJump(item)}
            >
              <div className="word-card">
                <span className="word-title">{item.word}</span>
                <span className="word-context">{item.context}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* 内容区 (手机上：默认隐藏，有 currentUrl 时全屏显示) */}
      <div className="content-area">
        {/* === 【新增】手机端专属返回按钮 === */}
        {currentUrl && (
          <button className="mobile-back-btn" onClick={handleBackToList}>
            ← 返回列表
          </button>
        )}

        {currentUrl ? (
          <iframe src={currentUrl} title="Viewer" key={currentUrl} />
        ) : (
          <div className="empty-state">
            <span className="pc-hint">👈 请在左侧选择单词</span>
            <span className="mobile-hint">👆 请搜索并选择单词</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
