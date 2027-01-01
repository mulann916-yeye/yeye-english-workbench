/* 开源版空词库占位文件（不含任何版权书籍内容或个人学习数据）
   你可以直接把自己的词库/教材 JSON 或 book8000.js 格式文件
   通过工作台页面里的「导入词库」按钮导入（数据仅保存在你自己的浏览器 localStorage）。
   或者直接用相同结构的 JS 文件替换本文件：

   window.__BOOK8000__ = {
     chapters: [
       {
         idx: 1,
         title: "Chapter 1 示例章节",
         sections: [
           {
             idx: 1,
             title: "Section 1 示例小节",
             vocab: [{ en: "wake up", zh: "醒来" }],
             topics: [
               {
                 no: 1,
                 zh: "示例话题",
                 en: "Sample Topic",
                 vocab: [{ en: "get up", zh: "起床" }],
                 lines: [{ en: "It's time to get up.", zh: "该起床了。" }]
               }
             ]
           }
         ]
       }
     ]
   };
*/
window.__BOOK8000__ = { chapters: [] };
