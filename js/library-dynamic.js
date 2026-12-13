/**
 * 牧羊人图书馆 动态功能 v1.2
 * 稳定版 - 全面修复
 */
(function() {

  function $(id) { return document.getElementById(id); }
  function $q(sel, root) { return (root || document).querySelector(sel); }
  function $qa(sel, root) { return (root || document).querySelectorAll(sel); }

  function storageGet(key, def) {
    try { var d = localStorage.getItem('sl_' + key); return d ? JSON.parse(d) : def; } catch(e) { return def; }
  }
  function storageSet(key, val) {
    try { localStorage.setItem('sl_' + key, JSON.stringify(val)); } catch(e) {}
  }

  var E = document.createElement.bind(document);
  var ROOT = (function() {
    var p = location.pathname || '/';
    var segments = p.split('/').filter(function(seg) { return !!seg; });
    var roots = { library: true, 'knowledge-hall': true, en: true, updateLog: true };
    var rootIndex = -1;
    for (var i = 0; i < segments.length; i++) {
      if (roots[segments[i]]) { rootIndex = i; break; }
    }
    if (rootIndex < 0) return './';
    var hasFile = /\.[^/]+$/.test(p);
    var depth = segments.length - rootIndex - (hasFile ? 1 : 0);
    if (depth < 1) depth = 1;
    return new Array(depth + 1).join('../');
  })();

  function toAbs(url) {
    var a = E('a');
    a.href = url;
    return a.href;
  }

  function copyText(text, done, fail) {
    var value = String(text == null ? '' : text);
    var onDone = typeof done === 'function' ? done : function() {};
    var onFail = typeof fail === 'function' ? fail : function() {};
    var fallback = function() {
      var ta = null;
      try {
        ta = E('textarea');
        ta.value = value;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        ta.style.top = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        if (!document.execCommand('copy')) throw new Error('copy command failed');
        onDone();
      } catch (e) {
        onFail(e);
      } finally {
        if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
      }
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(onDone, fallback);
        return;
      }
    } catch (e) {}
    fallback();
  }

  /* ========== 1. SEARCH ========== */
  var Search = {
    data: [
      {t:'图书馆更新计划',u:toAbs(ROOT+'library/misc/updatePlanOfTheLibrary.html'),k:'图书馆更新计划 Update Plan of The Library 信息文章 提示词'},
      {t:'在Irikana中融合沙盒与开放世界的尝试',u:toAbs(ROOT+'library/paper/exploringTheBlendOfSandboxAndOpenWorldDesignInIrikana.html'),k:'在Irikana中融合沙盒与开放世界的尝试 Exploring the Blend of Sandbox and Open-World Design in Irikana 信息文章 新闻 新闻'},
      {t:'大失败',u:toAbs(ROOT+'library/paper/theBigFailure.html'),k:'大失败 The Big Failure 信息文章 新闻 新闻'},
      {t:'庞然大物',u:toAbs(ROOT+'library/paper/aHugeStuff.html'),k:'庞然大物 A Huge Stuff 信息文章 新闻 新闻'},
      {t:'本地部署Qwen 3.5 4B',u:toAbs(ROOT+'library/paper/locallyHostedQwen354B.html'),k:'本地部署Qwen 3.5 4B Locally Hosted Qwen 3.5 4B 信息文章 新闻 新闻'},
      {t:'Antigravity两周额度耗尽',u:toAbs(ROOT+'library/paper/twoWeeklyLimitOnAntigravityRanOut.html'),k:'Antigravity两周额度耗尽 Two Weekly Limit on Antigravity Ran Out 信息文章 新闻 新闻'},
      {t:'计算生活费记录',u:toAbs(ROOT+'library/paper/calculateTheAllowanceRecord.html'),k:'计算生活费记录 Calculate The Allowance Record 信息文章 新闻 新闻'},
      {t:'转向Gemini',u:toAbs(ROOT+'library/paper/turnToGemini.html'),k:'转向Gemini Turn to Gemini 信息文章 新闻 新闻'},
      {t:'IC惊现课程表接口',u:toAbs(ROOT+'library/paper/scheduleApiMightBeInInstlabCloud.html'),k:'IC惊现课程表接口 Schedule API Might Be In INSTLAB Cloud 信息文章 新闻 新闻'},
      {t:'Token均价新史低',u:toAbs(ROOT+'library/paper/aRecordLowOfTokenAveragePrice.html'),k:'Token均价新史低 A Record Low of Token Average Price 信息文章 新闻 新闻'},
      {t:'每日编程用量第一部分',u:toAbs(ROOT+'library/misc/tokensForEveryDayPartI.html'),k:'每日编程用量第一部分 Tokens for Every Day Part I 信息文章 动态'},
      {t:'无人值守开启Opus 5的长任务的尝试',u:toAbs(ROOT+'library/paper/aTestOfOpus5LongShotWithNoOnesWatch.html'),k:'无人值守开启Opus 5的长任务的尝试 A Test of Opus 5 Long Shot With No One\'s Watch 信息文章 新闻'},
      {t:'初次使用Claude Code',u:toAbs(ROOT+'library/paper/theFirstTimeToClaudeCode.html'),k:'初次使用Claude Code The First Time to Claude Code 信息文章 新闻 新闻'},
      {t:'最便宜的氛围编程',u:toAbs(ROOT+'library/paper/theMostCheapestVibeCoding.html'),k:'最便宜的氛围编程 The Most Cheapest Vibe Coding 信息文章 新闻 新闻'},
      {t:'SlyWrite实现完全软件内获取更新',u:toAbs(ROOT+'library/paper/absoluteInAppUpdateDownloadInSlyWrite.html'),k:'SlyWrite实现完全软件内获取更新 Absolute In-app Update Download in SlyWrite 信息文章 新闻 新闻'},
      {t:'肉鸽游戏烘焙中',u:toAbs(ROOT+'library/paper/aRogueLikeGame.html'),k:'肉鸽游戏烘焙中 A rogue-like game 信息文章 新闻 新闻'},
      {t:'INSTLAB CLOUD Mobile或将问世',u:toAbs(ROOT+'library/paper/instlabCloudMobileMightComeOutSoon.html'),k:'INSTLAB CLOUD Mobile或将问世 INSTLAB CLOUD Mobile Might Come Out Soon 信息文章 新闻 新闻'},
      {t:'测试文章20260803N1',u:toAbs(ROOT+'library/misc/experimental/testPaper20260803N1.html'),k:'测试文章20260803N1 Test Paper 20260803N1 实验性文章'},
      {t:'SlyWrite的诞生',u:toAbs(ROOT+'library/paper/theBirthOfSlyWrite.html'),k:'SlyWrite的诞生 The Birth of SlyWrite 信息文章 新闻'},
      {t:'牧羊人图书馆主页',u:toAbs(ROOT+'index.html'),k:'主页 图书馆 入门 规则 功能'},
      {t:'图书馆入门',u:toAbs(ROOT+'library/intro.html'),k:'介绍 牧羊人图书馆 存放知识之地'},
      {t:'图书馆规则',u:toAbs(ROOT+'library/rule.html'),k:'规则 使用规范 注意事项'},
      {t:'图书馆功能',u:toAbs(ROOT+'library/feature.html'),k:'功能 能力 特性 描述'},
      {t:'知识馆',u:toAbs(ROOT+'knowledge-hall/index.html'),k:'知识馆 分馆 分类 现象 可回忆 可追溯'},
      {t:'现象',u:toAbs(ROOT+'knowledge-hall/categories/phenomenon.html'),k:'现象 原始知识 被发现 被观察'},
      {t:'可回忆知识',u:toAbs(ROOT+'knowledge-hall/categories/recallable.html'),k:'可回忆 稳定 随时提出 想象 创造'},
      {t:'可追溯知识',u:toAbs(ROOT+'knowledge-hall/categories/traceable.html'),k:'可追溯 记录保存 考察 转换'},
      {t:'SOTM I 2026后记',u:toAbs(ROOT+'library/paper/SOTM-I-2026-postscript.html'),k:'柏大辅 Stella 电子 后摇滚 音乐 推荐'},
      {t:'记录的冲动',u:toAbs(ROOT+'library/paper/impulse-to-record.html'),k:'记录 冲动 写作 动机 录音文章'},
      {t:'视觉组件标准已创建',u:toAbs(ROOT+'library/paper/visual-component-standards-created.html'),k:'视觉组件 标准 样式 信息框 折叠块'},
      {t:'活跃开发阶段',u:toAbs(ROOT+'library/paper/library-may-enter-active-development.html'),k:'活跃开发 Alpha 更新'},
      {t:'Minesia更新',u:toAbs(ROOT+'library/paper/minesia-0.0.16-update.html'),k:'Minesia 更新 版本 公开测试'},
      {t:'知识馆启用',u:toAbs(ROOT+'library/paper/knowledge-hall-launch.html'),k:'知识馆 启用 分馆 分类'},
      {t:'Minesia公开测试',u:toAbs(ROOT+'library/paper/minesia-first-public-test.html'),k:'Minesia 创世 公开测试 addon 普通文章'},
      {t:'周三狂热',u:toAbs(ROOT+'library/paper/wednesday-frenzy-and-difficult-review.html'),k:'周三 狂热 复习 困难 新闻'},
      {t:'语义化更新',u:toAbs(ROOT+'library/paper/semantic-visual-component-update.html'),k:'语义化 视觉组件 更新 标准'},
      {t:'逆向法与单摆对称性',u:toAbs(ROOT+'library/paper/backwards-and-pendulum-symmetry.html'),k:'逆向法 单摆 对称性 物理 手写文章'},
      {t:'逆向法·下滑问题',u:toAbs(ROOT+'library/paper/backwards-sliding-problem.html'),k:'逆向法 下滑 物理 手写文章'},
      {t:'六月二日',u:toAbs(ROOT+'library/paper/june-second-diary.html'),k:'六月二日 日记 手写文章'},
      {t:'坐立不安',u:toAbs(ROOT+'library/paper/restless.html'),k:'坐立不安 信息文章 新闻'},
      {t:'坐立不安的材料对话',u:toAbs(ROOT+'library/paper/restless-material-dialog.html'),k:'坐立不安 材料 对话 AI'},
      {t:'睡过头',u:toAbs(ROOT+'library/paper/woke-up-late.html'),k:'睡过头 日记 手写文章'},
      {t:'测试新闻20260802',u:toAbs(ROOT+'library/paper/testNews20260802.html'),k:'测试新闻 20260802 信息文章 新闻'},
      {t:'测试新闻',u:toAbs(ROOT+'library/paper/testNewsOn20260802.html'),k:'测试新闻 信息文章 新闻'},
      {t:'测试文章',u:toAbs(ROOT+'library/misc/experimental/test-article.html'),k:'测试文章 实验性文章 移动端 App'}
    ],
    overlay: null,
    isOpen: false,

    init: function() {
      var btn = E('button');
      btn.id = 'sl-search-btn';
      btn.className = 'search-toggle-btn';
      btn.innerHTML = '&#128269;';
      btn.title = '\u7ad9\u5185\u641c\u7d22 (\u6309 / \u952e)';
      btn.setAttribute('type', 'button');
      var self = this;
      btn.addEventListener('click', function(ev) {
        ev.preventDefault();
        ev.stopPropagation();
        self.toggle();
      });
      document.body.appendChild(btn);
      this.btnEl = btn;

      var ov = E('div');
      ov.id = 'sl-search-overlay';
      ov.className = 'search-overlay';
      ov.innerHTML =
        '<div class="search-container" id="sl-search-c">' +
          '<div class="search-header" id="sl-search-h">' +
            '<div class="search-input-wrapper"><span class="search-icon">&#128269;</span><input type="text" id="sl-si" class="search-input" placeholder="\u641c\u7d22\u6587\u7ae0\u3001\u9875\u9762\u3001\u77e5\u8bc6\u70b9..." autocomplete="off"></div>' +
            '<button type="button" class="search-close-btn" id="sl-sc" title="\u5173\u95ed">&times;</button>' +
          '</div>' +
          '<div class="search-results" id="sl-sr"><div class="search-help">\u8f93\u5165\u5173\u952e\u8bcd\u5f00\u59cb\u641c\u7d22</div></div>' +
        '</div>';
      document.body.appendChild(ov);
      this.overlay = ov;

      var closeBtn = $('sl-sc');
      if (closeBtn) closeBtn.onclick = function() { self.close(); };
      ov.onclick = function(e) { if (e.target === ov || e.target.id === 'sl-search-overlay') self.close(); };

      var inp = $('sl-si');
      if (inp) {
        inp.oninput = function() { setTimeout(function() { self.doSearch(inp.value); }, 180); };
        inp.onkeydown = function(e) {
          var items = $qa('.search-result-item');
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            var dir = e.key === 'ArrowDown' ? 1 : -1;
            var cur = -1;
            var items = $qa('.search-result-item');
            for (var i = 0; i < items.length; i++) { if (items[i].classList.contains('sel')) cur = i; }
            if (cur >= 0 && items[cur]) items[cur].classList.remove('sel');
            cur = Math.max(-1, Math.min(items.length - 1, cur + dir));
            if (cur >= 0 && items[cur]) { items[cur].classList.add('sel'); items[cur].scrollIntoView({block:'nearest'}); }
          }
          if (e.key === 'Enter') {
            var sel = $qa('.search-result-item.sel');
            if (sel.length > 0) sel[0].click();
          }
        };
      }

      document.addEventListener('keydown', function(e) {
        if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
          var t = document.activeElement ? document.activeElement.tagName : '';
          if (t !== 'INPUT' && t !== 'TEXTAREA' && t !== 'SELECT') {
            e.preventDefault();
            self.open();
          }
        }
        if (e.key === 'Escape' && self.isOpen) self.close();
      });

      // 动态补充：从 GitHub 仓库目录自动收录静态数据中缺失的文章（如 App 上传的新文章）
      this.fetchDynamic();
    },

    /**
     * 动态补充搜索条目：列出仓库文章目录，对静态 Search.data 中缺失的 html
     * 抓取其 <title> 生成条目。异步执行，不阻塞搜索。
     */
    fetchDynamic: function() {
      var self = this;
      var dirs = ['library/paper', 'library/misc/experimental', 'en/library/paper'];
      var existing = {};
      for (var i = 0; i < self.data.length; i++) {
        var u = self.data[i].u || '';
        var m = u.match(/library\/(?:paper|misc\/experimental)\/([^\/]+\.html)$/) || u.match(/en\/library\/paper\/([^\/]+\.html)$/);
        if (m) existing[m[1]] = true;
      }
      dirs.forEach(function(dir) {
        fetch('https://api.github.com/repos/Irikana/Irikana.github.io/contents/' + dir)
          .then(function(r) { return r.json(); })
          .then(function(files) {
            if (!Array.isArray(files)) return;
            var pending = files.filter(function(f) {
              return f.type === 'file' && /\.html$/i.test(f.name) && f.name !== 'index.html' && !existing[f.name];
            });
            pending.forEach(function(f) {
              fetch(f.download_url)
                .then(function(r) { return r.text(); })
                .then(function(html) {
                  var t = html.match(/<title>([^<]+)<\/title>/);
                  if (!t) return;
                  var title = t[1].replace(/^\s*牧羊人图书馆\s*-\s*/, '').trim();
                  var name = f.name.replace(/\.html$/, '');
                  var path = dir + '/' + f.name;
                  self.data.push({ t: title, u: toAbs(ROOT + path), k: title + ' ' + name });
                }).catch(function() {});
            });
          }).catch(function() {});
      });
    },

    toggle: function() { this.isOpen ? this.close() : this.open(); },
    open: function() {
      if (!this.overlay) this.init();
      if (!this.overlay) return;
      this.overlay.classList.add('active');
      this.isOpen = true;
      var inp = $('sl-si');
      if (inp) { setTimeout(function() { inp.focus(); inp.value = ''; }, 100); }
    },
    close: function() {
      if (!this.overlay) return;
      this.overlay.classList.remove('active');
      this.isOpen = false;
      this.query = '';
      this.results = [];
      var inp = $('sl-si');
      var res = $('sl-sr');
      if (inp) inp.value = '';
      if (res) res.innerHTML = '<div class="search-help">\u8f93\u5165\u5173\u952e\u8bcd\u5f00\u59cb\u641c\u7d22</div>';
    },

    doSearch: function(q) {
      var box = $('sl-sr');
      if (!box) return;
      if (!q || !q.trim()) { box.innerHTML = '<div class="search-help">\u8f93\u5165\u5173\u952e\u8bcd\u5f00\u59cb\u641c\u7d22</div>'; this.query = ''; return; }
      q = q.toLowerCase().trim();
      this.query = q;
      var results = [];
      for (var i = 0; i < this.data.length; i++) {
        /* 关键词与标题一律转小写比对：原先直接 k.indexOf(q)，而 k 里存的是 Tokens / Claude /
           Minesia 这类首字母大写的词，搜 token 永远命不中（中文没有大小写，所以现象是"只有英文搜不到"） */
        var k = (this.data[i].k || '').toLowerCase();
        var t = (this.data[i].t || '').toLowerCase();
        if (k.indexOf(q) > -1 || t.indexOf(q) > -1) results.push({ e: this.data[i], at: '', body: false });
        if (results.length >= 10) break;
      }
      this.results = results;
      this.render();
      /* 正文层：标题与关键词索引之外，再按页面正文兜一遍（异步、结果里标注「正文」） */
      if (q.length >= 2) this.ft.collect(q);
    },

    render: function() {
      var box = $('sl-sr');
      if (!box) return;
      var q = this.query, results = this.results || [];
      if (!results.length) {
        box.innerHTML = '<div class="search-no-results">\u672a\u627e\u5230 "' + q + '" \u76f8\u5173\u7ed3\u679c' +
          (this.ft.running ? '<div class="search-ft-hint">\u6b63\u5728\u68c0\u7d22\u5404\u9875\u6b63\u6587\u2026</div>' : '') + '</div>';
        return;
      }
      var h = '';
      for (var j = 0; j < results.length; j++) {
        var it = results[j];
        h += '<a href="' + it.e.u + (it.e.u.indexOf('?') > -1 ? '&' : '?') + 'q=' + encodeURIComponent(q) + '" class="search-result-item">';
        h += '<span class="search-result-title">' + it.e.t + (it.body ? '<span class="search-result-kind">\u6b63\u6587</span>' : '') + '</span>';
        h += '<span class="search-result-excerpt">' + (it.body ? it.at : it.e.k.substring(0, 70)) + '</span></a>';
      }
      box.innerHTML = h;
      if (this.ft.running && !this.ftDone) {
        var hint = E('div');
        hint.className = 'search-ft-hint';
        hint.innerHTML = '\u6b63\u5728\u8865\u5145\u68c0\u7d22\u5404\u9875\u6b63\u6587\u2026';
        box.appendChild(hint);
      }
    },

    /* ========== 1b. 正文检索层 ==========
       Search.data 的 k 是人工/上传时写入的关键词，正文内容从来不参与检索，
       所以"文章里出现过的词"搜不到。站点是纯静态、没有构建流水线，
       提交一份预生成索引必然过期，因此这里在浏览器里现建：
       首次需要时按需抓取已登记页面的可见文字，转小写后匹配，
       结果缓存在 localStorage（sl_search-text，默认 7 天有效），本次会话内不再重复抓。
       抓取失败静默跳过，标题层结果照常显示。 */
    ft: {
      KEY: 'search-text',
      TTL: 7 * 24 * 3600 * 1000,
      CAP: 20000,       // 单页最多收录字符数
      MAX: 80,          // 单轮最多处理页面数
      CONC: 4,          // 并发抓取数
      running: false,
      startedAt: 0,
      cache: null,
      read: function() {
        if (this.cache) return this.cache;
        this.cache = storageGet(this.KEY, null) || {};
        return this.cache;
      },
      save: function() {
        var cache = this.read();
        var keys = Object.keys(cache);
        if (keys.length > 300) {
          // 只保留最近用过的 300 页，避免 localStorage 越写越大
          keys.sort(function(a, b) { return ((cache[a] && cache[a].t) | 0) - ((cache[b] && cache[b].t) | 0); });
          for (var i = 0; i < keys.length - 300; i++) delete cache[keys[i]];
        }
        storageSet(this.KEY, cache);
      },
      plain: function(html) {
        return String(html || '')
          .replace(/<script[\s\S]*?<\/script>/gi, ' ')
          .replace(/<style[\s\S]*?<\/style>/gi, ' ')
          .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
          .replace(/<!--[\s\S]*?-->/g, ' ')
          .replace(/<[^>]+>/g, ' ')
          .replace(/&nbsp;/gi, ' ')
          .replace(/&amp;/gi, '&')
          .replace(/&lt;/gi, '<')
          .replace(/&gt;/gi, '>')
          .replace(/&quot;/gi, '"')
          .replace(/&#\d+;/g, ' ')
          .replace(/\s+/g, ' ')
          .toLowerCase()
          .substring(0, this.CAP);
      },
      textOf: function(entry, cb) {
        var cache = this.read();
        var rec = cache[entry.u];
        if (rec && rec.x !== undefined && (Date.now() - (rec.t || 0)) < this.TTL) { cb(rec.x); return; }
        var self = this;
        try {
          fetch(entry.u).then(function(r) { return r.ok ? r.text() : ''; }).then(function(html) {
            var txt = self.plain(html);
            cache[entry.u] = { t: Date.now(), x: txt };
            self.save();
            cb(txt);
          }).catch(function() { cb(''); });
        } catch (e) { cb(''); }
      },
      excerpt: function(text, q) {
        var at = text.indexOf(q);
        if (at < 0) return '';
        var from = Math.max(0, at - 24);
        var piece = text.substring(from, Math.min(text.length, at + q.length + 52))
          .replace(/^\s+/, '').replace(/[<>&]/g, ' ');
        return (from > 0 ? '\u2026' : '') + piece + '\u2026';
      },
      collect: function(q) {
        var S = Search, self = this;
        /* 卡死兜底：一轮最多 25 秒，超时允许重开，避免某个 fetch 挂住后正文层再也不跑 */
        if (this.running && Date.now() - this.startedAt < 25000) return;
        if (S.query !== q) return;
        this.running = true;
        this.startedAt = Date.now();

        var have = {};
        for (var i = 0; i < S.results.length; i++) have[S.results[i].e.u] = true;
        var queue = [];
        for (var j = 0; j < S.data.length && queue.length < this.MAX; j++) {
          var e = S.data[j];
          if (!e || !e.u || have[e.u]) continue;
          if (/^(https?:|file:)/i.test(e.u) && e.u.indexOf(location.host) < 0) continue;
          if (e.u.indexOf('api.github.com') > -1) continue;
          queue.push(e);
        }

        var idx = 0, pending = 0;
        function lane() {
          if (S.query !== q) { self.running = false; return; }
          if (idx >= queue.length) {
            if (pending === 0) { self.running = false; S.ftDone = true; S.render(); }
            return;
          }
          var entry = queue[idx++];
          pending++;
          self.textOf(entry, function(text) {
            pending--;
            if (text && text.indexOf(q) > -1 && S.query === q) {
              var dup = false;
              for (var n = 0; n < S.results.length; n++) { if (S.results[n].e.u === entry.u) { dup = true; break; } }
              if (!dup) {
                S.results.push({ e: entry, at: self.excerpt(text, q), body: true });
                if (S.results.length > 20) S.results.length = 20;
                S.render();
              }
            }
            lane();
          });
        }
        var lanes = Math.max(1, Math.min(this.CONC, queue.length));
        for (var w = 0; w < lanes; w++) lane();
        if (!queue.length) { this.running = false; S.render(); }
      }
    },
  };

  /* ========== 2. TOC (内联式，不挤内容；全面支持 H1–H6 自动多级数字序号) ========== */
  var TOC = {
    isExcludedHeading: function(h) {
      if (!h) return true;
      if (h.getAttribute && h.getAttribute('data-no-toc') !== null) return true;
      if (h.classList && (
        h.classList.contains('news-featured-title') ||
        h.classList.contains('kh-entry-title') ||
        h.classList.contains('kh-graph-title')
      )) return true;
      var p = h.parentNode;
      while (p && p.nodeType === 1) {
        if (p.getAttribute && p.getAttribute('data-no-toc') !== null) return true;
        if (p.classList && (
          p.classList.contains('sl-pop') ||
          p.classList.contains('auto-toc') ||
          p.classList.contains('kh-sidebar') ||
          p.classList.contains('kh-graph-panel') ||
          p.classList.contains('works-hero') ||
          p.classList.contains('reader-actions') ||
          p.classList.contains('sl-history-modal') ||
          p.classList.contains('news-featured')
        )) return true;
        p = p.parentNode;
      }
      return false;
    },
    hasExplicitPrefix: function(text) {
      return /^\s*(?:\d+(?:\.\d+)*[.、:：\s]|[一二三四五六七八九十百]+[、.．\s])/.test(text || '');
    },
    levelOf: function(h) {
      return parseInt((h && h.tagName ? h.tagName.charAt(1) : '2'), 10) || 2;
    },
    numberHeadings: function(hs, minLevel) {
      var counters = [0, 0, 0, 0, 0, 0];
      for (var i = 0; i < hs.length; i++) {
        var h = hs[i];
        var depth = Math.max(0, Math.min(5, this.levelOf(h) - minLevel));
        counters[depth]++;
        for (var c = depth + 1; c < 6; c++) counters[c] = 0;
        if (h.getAttribute('data-sl-numbered') === '1' || h.querySelector('.sl-heading-num')) {
          continue;
        }
        var rawText = (h.textContent || '').trim();
        if (this.hasExplicitPrefix(rawText)) continue;
        var parts = [];
        for (var k = 0; k <= depth; k++) parts.push(counters[k]);
        var prefix = depth === 0 ? (parts[0] + '.') : parts.join('.');
        var span = E('span');
        span.className = 'sl-heading-num';
        span.textContent = prefix + ' ';
        h.insertBefore(span, h.firstChild);
        h.setAttribute('data-sl-numbered', '1');
      }
    },
    init: function() {
      if (location.pathname.indexOf('/knowledge-hall/index.html') > -1) return;
      var main = $q('.kh-main') || $q('.sl-md-article') || $q('#main-content') || $q('main') || $q('.content-main');
      if (!main) return;
      var rawHs = main.querySelectorAll('h1, h2, h3, h4, h5, h6');
      var hs = [];
      var minLevel = 6;
      for (var r = 0; r < rawHs.length; r++) {
        if (!this.isExcludedHeading(rawHs[r])) {
          hs.push(rawHs[r]);
          var lv = this.levelOf(rawHs[r]);
          if (lv < minLevel) minLevel = lv;
        }
      }
      if (!hs.length) return;
      this.numberHeadings(hs, minLevel);
      if (hs.length < 2) return;

      var nav = E('nav');
      nav.className = 'auto-toc';
      nav.id = 'auto-toc';
      nav.innerHTML =
        '<div class="auto-toc-header"><span class="auto-toc-title">&#128214; \u76ee\u5f55</span><button type="button" class="auto-toc-toggle" id="toc-toggle">&#9660;</button></div>' +
        '<div class="auto-toc-list" id="toc-list"></div>';
      main.insertBefore(nav, main.firstChild);
      nav.style.display = 'none';

      var list = $('toc-list');
      for (var i = 0; i < hs.length; i++) {
        var h = hs[i];
        if (!h.id) h.id = 'toc-' + i;
        var item = E('a');
        var relLevel = Math.max(1, Math.min(6, this.levelOf(h) - minLevel + 1));
        item.className = 'auto-toc-link auto-toc-level-' + relLevel;
        item.textContent = h.textContent;
        item.href = '#' + h.id;
        (function(tid) {
          item.onclick = function(ev) {
            ev.preventDefault();
            var el = document.getElementById(tid);
            if (el) {
              var off = el.getBoundingClientRect().top + window.pageYOffset - 18;
              window.scrollTo({ top: off, behavior: 'smooth' });
            }
            var act = $qa('.auto-toc-link.active');
            for (var k = 0; k < act.length; k++) act[k].classList.remove('active');
            this.classList.add('active');
          };
        })(h.id);
        list.appendChild(item);
      }

      var toggleBtn = $('toc-toggle');
      var header = nav.querySelector('.auto-toc-header');
      if (toggleBtn && header) {
        toggleBtn.onclick = function(e) { if (e) e.stopPropagation(); nav.classList.toggle('collapsed'); };
        header.onclick = function(e) {
          if (e.target === toggleBtn) return;
          nav.classList.toggle('collapsed');
        };
      }

      if (typeof IntersectionObserver !== 'undefined') {
        var obs = new IntersectionObserver(function(entries) {
          for (var k = 0; k < entries.length; k++) {
            if (entries[k].isIntersecting) {
              var act = $qa('.auto-toc-link.active');
              for (var m = 0; m < act.length; m++) act[m].classList.remove('active');
              var ai = $q('.auto-toc-link[href="#' + entries[k].target.id + '"]');
              if (ai) ai.classList.add('active');
              if (typeof TocFloat !== 'undefined' && TocFloat.visible && TocFloat.panel) {
                var cloneAi = TocFloat.panel.querySelector('.auto-toc-link[href="#' + entries[k].target.id + '"]');
                if (cloneAi) {
                  var allClone = TocFloat.panel.querySelectorAll('.auto-toc-link.active');
                  for (var p = 0; p < allClone.length; p++) allClone[p].classList.remove('active');
                  cloneAi.classList.add('active');
                }
              }
            }
          }
        }, { rootMargin: '-15% 0px -70% 0px', threshold: 0 });
        for (var n = 0; n < hs.length; n++) obs.observe(hs[n]);
      }
    }
  };

  /* ========== 3. READING META ========== */
  var RMeta = {
    init: function() {
      var content = $q('.left-align') || $q('.kh-content') || $q('.content-main') || $q('main');
      if (!content) return;
      var text = content.textContent || '';
      var cn = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
      var en = (text.match(/[a-zA-Z]+/g) || []).length;
      var mins = Math.max(1, Math.ceil((cn + en * 5) / 500));
      var meta = $q('.article-meta');
      if (!meta) return;
      var item = E('div');
      item.className = 'article-meta-item';
      item.innerHTML = '<span class="article-meta-label">&#128214; \u9605\u8bfb\uff1a</span><span class="article-meta-value">' + mins + ' \u5206\u949f \u00b7 ' + (cn + en).toLocaleString() + ' \u5b57</span>';
      meta.appendChild(item);
    }
  };

  /* ========== 3.5 READER ACTIONS ========== */
  var ReaderActions = {
    init: function() {
      var demos = $qa('.reader-actions[data-reader-actions-demo]');
      for (var i = 0; i < demos.length; i++) this.bind(demos[i]);

      var articleMeta = $q('.article-meta');
      var knowledgeMeta = $q('.kh-entry-meta');
      if (!articleMeta && !knowledgeMeta) return;
      if ($q('.reader-actions:not([data-reader-actions-demo])')) return;

      var box = E('div');
      box.className = 'reader-actions';
      box.setAttribute('aria-label', '读者操作');

      var label = E('div');
      label.className = 'reader-actions-label';
      label.textContent = '读者操作';
      box.appendChild(label);

      var isEn = location.pathname.indexOf('/en/') > -1 || (document.documentElement && document.documentElement.lang === 'en');
      var buttons = E('div');
      buttons.className = 'reader-actions-buttons';
      buttons.appendChild(this.button('link', isEn ? 'Copy Link' : '复制链接'));
      buttons.appendChild(this.button('citation', isEn ? 'Copy Citation' : '复制引用条目'));
      buttons.appendChild(this.button('history', isEn ? 'View History' : '查看历史改动'));
      box.appendChild(buttons);
      this.bind(box);

      if (knowledgeMeta) {
        var main = $q('.kh-main');
        if (!main) return;
        var footer = $q('.kh-footer-mobile', main);
        main.insertBefore(box, footer || null);
      } else {
        var content = $q('.content-main');
        if (content) content.appendChild(box);
      }
    },
    button: function(action, label) {
      var btn = E('button');
      btn.type = 'button';
      btn.className = 'reader-action-btn';
      btn.setAttribute('data-reader-action', action);
      btn.textContent = label;
      return btn;
    },
    bind: function(box) {
      if (!box || box.getAttribute('data-reader-actions-bound') === 'true') return;
      box.setAttribute('data-reader-actions-bound', 'true');
      var self = this;
      var buttons = $qa('[data-reader-action]', box);
      for (var i = 0; i < buttons.length; i++) {
        buttons[i].addEventListener('click', function() {
          var action = this.getAttribute('data-reader-action');
          if (action === 'history') {
            HistoryViewer.open();
            return;
          }
          var value = action === 'citation' ? self.citation() : self.url();
          var btn = this;
          copyText(value, function() { self.feedback(btn, true); }, function() { self.feedback(btn, false); });
        });
      }
    },
    url: function() {
      return location.href.replace(/[?#].*$/, '');
    },
    title: function() {
      var el = $q('.page-title-main') || $q('.kh-entry-title');
      if (el && el.textContent.trim()) return el.textContent.trim();
      return (document.title || '')
        .replace(/^\s*牧羊人图书馆\s*[-|]\s*/, '')
        .replace(/^\s*知识馆\s*[-|]\s*/, '')
        .replace(/\s*[-|]\s*牧羊人图书馆\s*$/, '')
        .trim();
    },
    author: function() {
      var items = $qa('.article-meta-item, .kh-entry-meta-item');
      for (var i = 0; i < items.length; i++) {
        var label = $q('.article-meta-label, .kh-entry-meta-label', items[i]);
        var value = $q('.article-meta-value, .kh-entry-meta-value', items[i]);
        if (label && value && /^(?:作者|Author)[:：]?$/i.test(label.textContent.replace(/\s/g, ''))) {
          var author = value.textContent.trim();
          if (author) return author;
        }
      }
      return '薛柯道';
    },
    date: function() {
      var items = $qa('.article-meta-item, .kh-entry-meta-item');
      var pub = '', cre = '', upd = '';
      for (var i = 0; i < items.length; i++) {
        var label = $q('.article-meta-label, .kh-entry-meta-label', items[i]);
        var value = $q('.article-meta-value, .kh-entry-meta-value', items[i]);
        if (!label || !value) continue;
        var t = label.textContent.replace(/\s/g, '');
        var v = value.textContent.trim();
        if (!v) continue;
        if (/^(?:发布日期|Published)[:：]?$/i.test(t)) {
          pub = v;
        } else if (/^(?:创建日期|Created)[:：]?$/i.test(t)) {
          cre = v;
        } else if (/^(?:最后更新|Updated|LastUpdated)[:：]?$/i.test(t)) {
          upd = v;
        }
      }
      var raw = pub || cre || upd;
      if (raw) {
        var m = raw.match(/(\d{4})[年/-](\d{1,2})[月/-](\d{1,2})/);
        if (m) {
          return m[1] + '年' + parseInt(m[2], 10) + '月' + parseInt(m[3], 10) + '日';
        }
        return raw;
      }
      var d = new Date();
      return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日';
    },
    citation: function() {
      var date = this.date();
      var isEn = location.pathname.indexOf('/en/') > -1 || (document.documentElement && document.documentElement.lang === 'en');
      if (isEn) {
        return this.author() + ', "' + this.title() + '", Shepherd\'s Library, ' + this.url() + ' (Published: ' + date + ').';
      }
      return this.author() + '：《' + this.title() + '》，牧羊人图书馆，' + this.url() + '（发布日期：' + date + '）。';
    },
    feedback: function(btn, ok) {
      if (!btn) return;
      var original = btn.getAttribute('data-reader-label') || btn.textContent;
      btn.setAttribute('data-reader-label', original);
      btn.textContent = ok ? '已复制' : '复制失败';
      setTimeout(function() { btn.textContent = original; }, 1400);
      if (!ok) SlPop.toast('复制失败，请手动选择内容', 'warn');
    }
  };

  /* ========== 4. THEME ========== */
  var Theme = {
    cur: 'system',
    icons: { system: '&#127767;', light: '&#9728;&#65039;', dark: '&#127769;' },
    tips: { system: '\u8ddf\u968f\u7cfb\u7edf', light: '\u6d45\u8272\u6a21\u5f0f', dark: '\u6df1\u8272\u6a21\u5f0f' },
    init: function() {
      this.cur = storageGet('theme', 'system');
      this.apply(this.cur);
      var btn = E('button');
      btn.id = 'sl-theme-btn';
      btn.className = 'theme-toggle-btn';
      btn.setAttribute('type', 'button');
      btn.onclick = function() { Theme.cycle(); };
      document.body.appendChild(btn);
      this.updateBtn(this.cur);
    },
    apply: function(t) {
      document.documentElement.classList.add('theme-transitioning');
      document.documentElement.classList.toggle('force-dark-mode', t === 'dark');
      document.documentElement.classList.toggle('force-light-mode', t === 'light');
      this.updateBtn(t);
      setTimeout(function() { document.documentElement.classList.remove('theme-transitioning'); }, 350);
    },
    cycle: function() {
      var o = ['system','light','dark'];
      this.cur = o[(o.indexOf(this.cur)+1)%3];
      storageSet('theme', this.cur);
      this.apply(this.cur);
    },
    updateBtn: function(t) {
      var b = $('sl-theme-btn');
      if (!b) return;
      b.innerHTML = this.icons[t] || this.icons.system;
      b.title = this.tips[t] + ' (\u70b9\u51fb\u5207\u6362)';
    }
  };

  /* ========== 5. BOOKMARKS ========== */
  var BM = {
    items: [],
    init: function() {
      this.items = storageGet('bookmarks', []);
      this.addBtn();
      this.makePanel();
    },
    addBtn: function() {
      if ($('sl-bm-btn')) return;
      var url = location.pathname;
      var title = document.title;
      var saved = false;
      for (var i = 0; i < this.items.length; i++) { if (this.items[i].url === url) { saved = true; break; } }
      var btn = E('button');
      btn.className = 'bookmark-btn' + (saved ? ' bookmarked' : '');
      btn.id = 'sl-bm-btn';
      btn.setAttribute('type', 'button');
      btn.innerHTML = saved ? '&#9733; \u5df2\u6536\u85cf' : '&#9734; \u6536\u85cf';
      btn.title = saved ? '\u53d6\u6d88\u6536\u85cf' : '\u6dfb\u52a0\u5230\u6536\u85cf\u5939';
      var self = this;
      btn.onclick = function(e) { if (e) e.preventDefault(); self.toggle(title, url, this); };
      var wrap = E('div');
      wrap.className = 'bookmark-btn-wrapper';
      wrap.appendChild(btn);
      /* 优先锚定页头主标题，避免正文(.sl-md-article / .left-align / .kh-content)内的 <h1> 被误识别为新文章 */
      var h1 = $q('.page-title-main') || $q('.kh-entry-title') || $q('header h1') || $q('.works-hero h1');
      if (!h1) {
        var allH1 = $qa('h1');
        for (var j = 0; j < allH1.length; j++) {
          var cand = allH1[j];
          var insideMd = false;
          var pr = cand.parentNode;
          while (pr && pr.nodeType === 1) {
            if (pr.classList && (
              pr.classList.contains('sl-md-article') ||
              pr.classList.contains('left-align') ||
              pr.classList.contains('kh-content')
            )) { insideMd = true; break; }
            pr = pr.parentNode;
          }
          if (!insideMd) { h1 = cand; break; }
        }
      }
      if (h1 && h1.parentNode) h1.parentNode.insertBefore(wrap, h1.nextSibling);
      else document.body.appendChild(wrap);
    },
    toggle: function(title, url, btn) {
      var idx = -1;
      for (var i = 0; i < this.items.length; i++) { if (this.items[i].url === url) { idx = i; break; } }
      if (idx > -1) {
        this.items.splice(idx, 1);
        btn.className = 'bookmark-btn'; btn.innerHTML = '&#9734; \u6536\u85cf'; btn.title = '\u6dfb\u52a0\u5230\u6536\u85cf\u5939';
        BM.showToast('\u5df2\u53d6\u6d88\u6536\u85cf');
      } else {
        this.items.push({title:title,url:url});
        btn.className = 'bookmark-btn bookmarked'; btn.innerHTML = '&#9733; \u5df2\u6536\u85cf'; btn.title = '\u53d6\u6d88\u6536\u85cf';
        BM.showToast('\u6536\u85cf\u6210\u529f');
      }
      storageSet('bookmarks', this.items);
      this.refreshPanel(); this.refreshTrigger();
    },
    showToast: function(msg) {
      /* 统一走分级提示构件（默认「提示」等级），保留旧调用签名 */
      try { SlPop.toast(msg, 'tip'); } catch (e) {
        var ex = $('sl-toast'); if (ex && ex.parentNode) ex.parentNode.removeChild(ex);
        var t = E('div'); t.id = 'sl-toast'; t.textContent = msg;
        t.className = 'sl-pop-toast sl-pop-tip';
        document.body.appendChild(t);
      }
    },
    makePanel: function() {
      var panel = E('div'); panel.className = 'bookmarks-panel'; panel.id = 'bookmarks-panel';
      panel.innerHTML = '<div class="bookmarks-panel-header"><span class="bookmarks-panel-title">&#128278; \u6211\u7684\u6536\u85cf\u5939</span><button type="button" class="bookmarks-panel-close" onclick="document.getElementById(\'bookmarks-panel\').classList.remove(\'active\')">&times;</button></div><div class="bookmarks-panel-list" id="bm-list"></div>';
      document.body.appendChild(panel);
      var trig = E('button'); trig.className = 'bookmarks-trigger-btn'; trig.id = 'bm-trigger'; trig.setAttribute('type', 'button');
      trig.innerHTML = '&#128278; \u6536\u85cf (' + this.items.length + ')';
      trig.title = '\u6253\u5f00\u6536\u85cf\u5939\u9762\u677f';
      var self = this; trig.onclick = function() { panel.classList.add('active'); self.refreshPanel(); };
      document.body.appendChild(trig); this.refreshPanel();
    },
    refreshPanel: function() {
      var list = $('bm-list'), trig = $('bm-trigger');
      if (trig) trig.innerHTML = '&#128278; \u6536\u85cf (' + this.items.length + ')';
      if (!list) return;
      if (!this.items.length) { list.innerHTML = '<div class="bookmarks-empty">\u6682\u65e0\u6536\u85cf<br>&#9734; \u6309\u94ae\u6dfb\u52a0\u6587\u7ae0</div>'; return; }
      var h = '';
      for (var i = 0; i < this.items.length; i++) h += '<div class="bookmark-item"><a href="' + this.items[i].url + '" class="bookmark-item-link">' + this.items[i].title + '</a><button type="button" class="bookmark-remove-btn" data-idx="' + i + '">&times;</button></div>';
      list.innerHTML = h;
      var btns = list.querySelectorAll('.bookmark-remove-btn');
      var self = this;
      for (var j = 0; j < btns.length; j++) (function(idx) {
        btns[idx].onclick = function(e) {
          if (e) { e.stopPropagation(); e.preventDefault(); }
          self.items.splice(idx, 1);
          storageSet('bookmarks', self.items);
          self.refreshPanel();
          BM.showToast('\u5df2\u79fb\u9664\u6536\u85cf');
          var cu = location.pathname;
          var b = $('sl-bm-btn');
          if (b) {
            var s = false;
            for (var k = 0; k < self.items.length; k++) {
              if (self.items[k].url === cu) s = true;
            }
            if (!s) {
              b.className = 'bookmark-btn';
              b.innerHTML = '&#9734; \u6536\u85cf';
              b.title = '\u6dfb\u52a0\u5230\u6536\u85cf\u5939';
            }
          }
        };
      })(parseInt(btns[j].dataset.idx));
    },
    refreshTrigger: function() { var t=$('bm-trigger'); if(t) t.innerHTML='&#128278; \u6536\u85cf ('+this.items.length+')'; }
  };

  /* ========== 6. READING TOOLS ========== */
  var RTools = {
    s: null,
    init: function() {
      this.s = storageGet('readingTools') || {fontSize:100,maxWidth:'standard',focusMode:false};
      this.apply(); this.mkBar();
    },
    apply: function() {
      var el = $q('.kh-main') || $q('#main-content') || $q('.content-width-limiter') || $q('main');
      if (!el) return;
      el.style.setProperty('font-size', this.s.fontSize + '%', 'important');
      if (this.s.maxWidth === 'narrow') { el.style.maxWidth = '700px'; el.style.marginLeft = 'auto'; el.style.marginRight = 'auto'; }
      else if (this.s.maxWidth === 'wide') { el.style.maxWidth = '1200px'; el.style.marginLeft = 'auto'; el.style.marginRight = 'auto'; }
      else { el.style.maxWidth = ''; el.style.marginLeft = ''; el.style.marginRight = ''; }
      document.body.classList.toggle('focus-mode', this.s.focusMode);
    },
    mkBar: function() {
      var bar=E('div');bar.className='reading-tools-toolbar';bar.id='reading-tools';
      bar.classList.add('collapsed');
      bar.innerHTML='<div class="tools-header" id="tools-hdr"><span class="tools-title">&#128214; \u9605\u8bfb\u5de5\u5177</span><button type="button" class="tools-collapse-btn" id="tools-clp">&#9660;</button></div><div class="tools-body" id="rt-body"></div>';
      document.body.appendChild(bar);
      var clp = $('tools-clp'), hdr = $('tools-hdr');
      if (clp && hdr) {
        clp.onclick = function(e) {
          if (e) e.stopPropagation();
          bar.classList.toggle('collapsed');
        };
        hdr.onclick = function(e) {
          if (e.target === clp) return;
          bar.classList.toggle('collapsed');
        };
      }
      this.renderBody();
    },
    renderBody: function() {
      var body = $('rt-body');
      if (!body) return;
      body.innerHTML =
        this.gRow('\u5b57\u53f7', [
          {t:'A&#8722;', f:'RTools.fnt(-5)'},
          {t:this.s.fontSize+'%', id:'fsd'},
          {t:'A+', f:'RTools.fnt(5)'}
        ]) +
        this.gRow('\u884c\u5bbd', [
          {t:'\u7a84', c:this.s.maxWidth==='narrow', f:"RTools.setW('narrow')"},
          {t:'\u6807\u51c6', c:this.s.maxWidth==='standard', f:"RTools.setW('standard')"},
          {t:'\u5bbd', c:this.s.maxWidth==='wide', f:"RTools.setW('wide')"}
        ]) +
        this.gRow('', [
          {t:this.s.focusMode?'\u9000\u51fa\u4e13\u6ce8':'\u4e13\u6ce8\u6a21\u5f0f', hl:true, f:'RTools.tgFoc()'}
        ]) +
        this.gRow('', [
          {t:'\u6253\u5370', f:'window.print()'}
        ]);
      var btns = body.querySelectorAll('.tool-btn');
      for (var i = 0; i < btns.length; i++) (function(b) {
        var fn = b.getAttribute('data-fn');
        if (fn) b.onclick = function() { eval(fn); RTools.renderBody(); };
      })(btns[i]);
    },
    gRow: function(label, items) {
      var g = '<div class="tool-group">';
      if (label) g += '<span class="tool-group-label">' + label + '</span>';
      g += '<div class="tool-buttons">';
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var cls = 'tool-btn';
        if (it.c) cls += ' active';
        if (it.hl) cls += ' tool-btn-highlight';
        g += '<button type="button" class="' + cls + '"';
        if (it.id) g += ' id="' + it.id + '"';
        g += ' data-fn="' + (it.f || '') + '">' + it.t + '</button>';
      }
      g += '</div></div>';
      return g;
    },
    fnt:function(d){this.s.fontSize=Math.max(80,Math.min(150,this.s.fontSize+d));storageSet('readingTools',this.s);this.apply();},
    setW:function(w){this.s.maxWidth=w;storageSet('readingTools',this.s);this.apply();},
    tgFoc:function(){this.s.focusMode=!this.s.focusMode;storageSet('readingTools',this.s);this.apply();}
  };

  /* ========== 7. I18N ========== */
  var I18N = {
    init: function() {
      var isEn = location.pathname.indexOf('/en/') > -1;
      var sw = E('div'); sw.className = 'i18n-switcher';
      var targetUrl = isEn ? (ROOT + 'index.html') : (ROOT + 'en/index.html');
      var targetLabel = isEn ? '\u4e2d\u6587\u7248' : 'English';
      sw.innerHTML = '<span class="i18n-current-lang">'+(isEn?'EN':'\u4e2d\u6587')+'</span><a class="i18n-switch-link" href="'+targetUrl+'">'+targetLabel+'</a>';
      if (!$q('.lang-switch-float') && !$q('[data-pop-key="lang-switch"]')) { var t=$q('.kh-sidebar')||$q('header'); if(t&&t.parentNode)t.parentNode.insertBefore(sw,t.nextSibling); else document.body.appendChild(sw); }
    }
  };

  /* ========== 8. VERSION ========== */
  var Ver = { v: 'alpha-032',
    init: function() {
      var footer = $q('.copyright-color') || $q('footer .copyright-text') || $q('.copyright-text');
      if (!footer || $q('.sl-version')) return;
      var s = E('span'); s.className = 'sl-version'; s.innerHTML = ' · '+this.v; footer.appendChild(s);
    }
  };

  /* ========== 9. QUICK NAV DRAG ========== */
  var QNDrag = {
    init: function() {
      var qn = $q('.quick-nav');
      if (!qn) return;
      var startY, startTop, dragging = false;
      qn.style.cursor = 'grab';
      qn.addEventListener('mousedown', function(e) {
        if (e.target.tagName === 'A' || e.target.tagName === 'BUTTON' || e.target.tagName === 'DIV' && e.target.classList.contains('quick-nav-content')) return;
        dragging = true;
        startY = e.clientY;
        startTop = qn.offsetTop;
        qn.style.cursor = 'grabbing';
        qn.style.transition = 'none';
        e.preventDefault();
      });
      document.addEventListener('mousemove', function(e) {
        if (!dragging) return;
        var dy = e.clientY - startY;
        var newTop = startTop + dy;
        var maxTop = window.innerHeight - qn.offsetHeight - 40;
        newTop = Math.max(40, Math.min(maxTop, newTop));
        qn.style.top = newTop + 'px';
      });
      document.addEventListener('mouseup', function() {
        if (!dragging) return;
        dragging = false;
        qn.style.cursor = 'grab';
        qn.style.transition = '';
        try { localStorage.setItem('sl_qn_top', qn.style.top); } catch(e) {}
      });
      // restore position
      try { var saved = localStorage.getItem('sl_qn_top'); if (saved) qn.style.top = saved; } catch(e) {}
    }
  };

  /* ========== STYLE ENFORCER (标准样式安全网) ========== */
  var StyleEnforcer = {
    init: function() {
      var style = E('style');
      style.id = 'sl-style-enforcer';
      style.textContent =
        /* 提示框：颜色一律走令牌。定义与明暗覆写在 css/style.css（--sl-box-info-* / --sl-box-warn-*，
           系统暗色偏好、手动切暗、主题令牌变体三条途径都由令牌承担）。
           这里只兜底尺寸与描边，绝不再写死一份 rgba 副本——本 <style> 注入在 head 末尾，
           带 !important 的旧副本会把提示框底色钉回近白色，正是「换配色只有线条变、背景不变」的成因。 */
        '.function-box-blue{background-color:var(--sl-box-info-bg)!important;border:1px solid var(--color-border)!important;border-left:4px solid var(--sl-box-info-edge)!important;color:var(--sl-box-info-ink)!important;font-size:15px!important;line-height:1.7!important;padding:16px!important;margin:8px 0!important;}' +
        '.notice-box-red{background-color:var(--sl-box-warn-bg)!important;border:1px solid var(--color-border)!important;border-left:4px solid var(--sl-box-warn-edge)!important;color:var(--sl-box-warn-ink)!important;font-size:15px!important;line-height:1.8!important;padding:16px!important;margin:16px 0!important;}' +
        '.quote-box-grey{background-color:var(--color-bg-subtle)!important;border:1px solid var(--color-border)!important;border-left:3px solid var(--color-text-light)!important;font-style:italic!important;color:var(--color-text-secondary)!important;padding:16px!important;margin:8px 0!important;}' +
        /* 正文表格与代码构件安全网兜底：包含移动端自适应容器与滚动回退 */
        '.sl-table-wrapper,.table-container,.table-responsive{width:100%!important;max-width:100%!important;overflow-x:auto!important;-webkit-overflow-scrolling:touch!important;margin:16px 0!important;}' +
        '.sl-table-wrapper table,.table-container table,.table-responsive table{display:table!important;width:100%!important;min-width:100%!important;margin:0!important;border-collapse:collapse!important;border:1px solid var(--color-border)!important;font-size:14px!important;line-height:1.6!important;border-radius:0!important;}' +
        '.content-main table:not(.sl-table-wrapper table),.left-align table:not(.sl-table-wrapper table),.kh-content table:not(.sl-table-wrapper table),.section-content table:not(.sl-table-wrapper table),table.sl-table:not(.sl-table-wrapper table){display:block!important;max-width:100%!important;overflow-x:auto!important;-webkit-overflow-scrolling:touch!important;border-collapse:collapse!important;width:100%!important;border:1px solid var(--color-border)!important;margin:16px 0!important;font-size:14px!important;line-height:1.6!important;border-radius:0!important;}' +
        '.content-main th,.content-main td,.left-align th,.left-align td,.kh-content th,.kh-content td,.section-content th,.section-content td,table.sl-table th,table.sl-table td{border:1px solid var(--color-border)!important;padding:8px 12px!important;}' +
        '.content-main th,.left-align th,.kh-content th,.section-content th,table.sl-table th{background-color:var(--color-bg-subtle)!important;font-weight:600!important;border-bottom:2px solid var(--color-border)!important;}' +
        '@media (max-width:768px){.content-main th,.content-main td,.left-align th,.left-align td,.kh-content th,.kh-content td,.section-content th,.section-content td,table.sl-table th,table.sl-table td{padding:6px 10px!important;font-size:13px!important;}}' +
        '.content-main :not(pre)>code,.left-align :not(pre)>code,.kh-content :not(pre)>code,.section-content :not(pre)>code,code.sl-inline-code{font-family:var(--sl-font-code,monospace)!important;background-color:var(--color-bg-subtle)!important;color:var(--color-accent)!important;padding:2px 6px!important;margin:0 2px!important;border:1px solid var(--color-border)!important;border-radius:0!important;font-size:0.88em!important;}' +
        '.content-main pre,.left-align pre,.kh-content pre,.section-content pre,pre.sl-code-block{background-color:var(--color-bg-subtle)!important;border:1px solid var(--color-border)!important;border-left:4px solid var(--color-accent)!important;padding:16px!important;margin:16px 0!important;overflow-x:auto!important;border-radius:0!important;line-height:1.55!important;}' +
        '.content-main pre code,.left-align pre code,.kh-content pre code,.section-content pre code,pre.sl-code-block code{background:transparent!important;border:none!important;padding:0!important;margin:0!important;color:var(--color-text-main)!important;font-size:inherit!important;}' +
        /* 正文加粗 / 斜体 / 删除线 / 引用块兜底（700 字重配合思源宋体/系统宋体） */
        '.left-align,.content-main,.kh-content,.sl-md-article{font-synthesis:weight style;}' +
        '.left-align strong,.content-main strong,.kh-content strong,.sl-md-article strong,.left-align b,.content-main b,.kh-content b,.sl-md-article b{font-weight:700!important;color:var(--color-text);}' +
        '.left-align em,.content-main em,.kh-content em,.sl-md-article em,.left-align i,.content-main i,.kh-content i,.sl-md-article i{font-style:italic;}' +
        '.left-align del,.content-main del,.kh-content del,.sl-md-article del,.left-align s,.content-main s,.kh-content s,.sl-md-article s{text-decoration:line-through;color:var(--color-text-secondary);}' +
        '.left-align blockquote,.content-main blockquote,.kh-content blockquote,.sl-md-article blockquote{margin:1.1em 0;padding:10px 16px;border-left:3px solid var(--color-accent);background-color:var(--color-bg-subtle);color:var(--color-text-secondary);}' +
        '.left-align blockquote p,.content-main blockquote p,.kh-content blockquote p,.sl-md-article blockquote p,.left-align li>p,.content-main li>p,.kh-content li>p,.sl-md-article li>p{text-indent:0!important;}' +
        /* 阅读进度条 */
        '#sl-reading-progress{position:fixed;top:0;left:0;height:6px;background:#7fb3d5;z-index:9999;transition:width 0.1s ease-out;width:0;pointer-events:none;}' +
        /* 隐藏内联目录 */
        '.auto-toc{display:none!important;}' +
        /* 搜索高亮 */
        '.sl-highlight{background:#fff3a6;padding:1px 3px;border-radius:0;font-weight:600;box-shadow:0 1px 3px rgba(255,200,0,0.25);color:#1a1a1a;}' +
        '@media (prefers-color-scheme: dark){.sl-highlight{background:#5c4d00;color:#fff8dc;}}' +
        '.force-dark-mode .sl-highlight{background:#5c4d00;color:#fff8dc;}' +
        /* 悬浮目录按钮（完全随主题色板与明暗变量联动） */
        '#sl-toc-float-btn{position:fixed;left:44px;top:50%;transform:translateY(-50%) scale(0);width:36px;height:36px;background:var(--color-bg);color:var(--color-text);border:1px solid var(--color-border);border-radius:0;cursor:pointer;font-size:15px;z-index:998;display:flex;align-items:center;justify-content:center;transition:all 0.25s cubic-bezier(0.4,0,0.2,1);opacity:0;box-shadow:2px 0 8px rgba(0,0,0,0.08);}' +
        '#sl-toc-float-btn svg{display:block;width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:1.9;}' +
        '#sl-toc-float-btn.visible{transform:translateY(-50%) scale(1);opacity:1;}' +
        '#sl-toc-float-btn:hover,#sl-toc-float-btn.active{background:var(--color-accent);color:var(--color-bg);border-color:var(--color-accent);}' +
        /* 悬浮目录面板（随主题色板联动） */
        '#sl-toc-float-panel{position:fixed;left:88px;top:50%;transform:translateY(-50%) translateX(-10px);max-height:60vh;width:236px;background:var(--color-bg);color:var(--color-text);border:1px solid var(--color-border);border-radius:0;z-index:997;opacity:0;pointer-events:none;transition:all 0.22s cubic-bezier(0.4,0,0.2,1);overflow-y:auto;box-shadow:4px 8px 24px rgba(0,0,0,0.12);}' +
        '#sl-toc-float-panel.visible{transform:translateY(-50%) translateX(0);opacity:1;pointer-events:auto;}' +
        '.sl-toc-panel-header{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px solid var(--color-border);font-size:13px;font-weight:700;color:var(--color-accent);letter-spacing:0.5px;position:sticky;top:0;background:var(--color-bg-subtle);z-index:1;}' +
        '.sl-toc-panel-close{background:none;border:none;font-size:18px;color:var(--color-text-light);cursor:pointer;line-height:1;}' +
        '.sl-toc-panel-close:hover{color:#c0392b;}' +
        '#toc-clone-list{padding:8px 0;font-size:13px;}' +
        '#toc-clone-list .auto-toc-link{color:var(--color-text-secondary);}' +
        '#toc-clone-list .auto-toc-link:hover{color:var(--color-accent);background:var(--color-bg-subtle);}' +
        '#toc-clone-list .auto-toc-link.active{color:var(--color-accent);background:var(--color-bg-muted);border-left-color:var(--color-accent);}' +
        /* 分级提示构件：小弹窗 / 模态弹窗 / 轻提示（颜色一律走主题令牌，随配色与明暗变换） */
        '.sl-pop-stack{position:fixed;top:24px;right:24px;z-index:1000;width:236px;max-width:calc(100vw - 32px);max-height:calc(100vh - 48px);display:flex;flex-direction:column;gap:8px;overflow-y:auto;}' +
        '.sl-pop{background-color:var(--color-bg);border:1px solid var(--color-border);border-left:4px solid var(--sl-pop-accent,var(--color-accent));box-shadow:0 4px 20px rgba(0,0,0,0.08);}' +
        '.sl-pop-tip{--sl-pop-accent:var(--color-accent);}.sl-pop-note{--sl-pop-accent:#2e7d5b;}.sl-pop-warn{--sl-pop-accent:#c0392b;}' +
        '.sl-pop-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 16px;background-color:var(--color-bg-subtle);border-bottom:1px solid var(--color-border);}' +
        '.sl-pop-title{font-size:14px;font-weight:700;letter-spacing:0.5px;color:var(--sl-pop-accent,var(--color-accent));}' +
        '.sl-pop-tag{font-size:10px;letter-spacing:1px;color:var(--color-text-light);}' +
        '.sl-pop-close{background:none;border:none;font-size:18px;line-height:1;color:var(--color-text-light);cursor:pointer;padding:0 4px;}' +
        '.sl-pop-body{padding:16px;}.sl-pop-desc{font-size:13.5px;line-height:1.6;color:var(--color-text-secondary);margin:0 0 8px 0;}' +
        '.sl-pop-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 16px;border-top:1px dashed var(--color-border);}' +
        '.sl-pop-snooze{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--color-text-light);cursor:pointer;}' +
        '.sl-pop-mask{position:fixed;inset:0;z-index:10001;display:flex;align-items:center;justify-content:center;padding:16px;background-color:rgba(15,15,15,0.42);}' +
        '.sl-pop-modal{width:520px;max-width:100%;max-height:82vh;overflow-y:auto;border-top:4px solid var(--sl-pop-accent,var(--color-accent));}' +
        '.sl-pop-btn{font-size:13px;padding:7px 18px;color:var(--color-bg);background-color:var(--sl-pop-accent,var(--color-accent));border:1px solid var(--sl-pop-accent,var(--color-accent));cursor:pointer;border-radius:0;}' +
        '.sl-pop-toast{position:fixed;top:-60px;left:50%;transform:translateX(-50%);z-index:10002;padding:8px 20px;font-size:13px;color:#fff;background-color:var(--sl-pop-accent,#2c3e50);border-left:4px solid rgba(0,0,0,0.18);transition:top 0.3s ease;}' +
        '.sl-pop-toast.visible{top:20px;}' +
        /* 脚注引用与返回链接不吃通用链接箭头（通用规则串长、特异性高，这里必须带 !important） */
        '.article-footnote-ref a::after,.article-footnote-back::after{content:none!important;}' +
        /* 知识馆侧栏与卡片：旧页面内联写死的颜色在此统一改由主题令牌驱动 */
        '.kh-sidebar{background-color:var(--color-bg-subtle)!important;border-right:1px solid var(--color-border)!important;}' +
        '.kh-site-title{color:var(--color-accent)!important;}.kh-equality{color:var(--color-text-light)!important;}' +
        '.kh-nav-item{color:var(--color-text)!important;border-radius:0!important;}' +
        '.kh-nav-item:hover{background-color:var(--color-bg-muted)!important;color:var(--color-accent)!important;}' +
        '.kh-nav-item.active,.kh-nav-item.active:hover{background-color:var(--color-accent)!important;color:var(--color-bg)!important;}' +
        '.kh-nav-divider{background-color:var(--color-border)!important;}.kh-nav-section{color:var(--color-text-light)!important;}' +
        '.kh-card{background-color:transparent!important;border:1px solid var(--color-border)!important;border-radius:0!important;}' +
        '.kh-footer{border-top:1px solid var(--color-border)!important;color:var(--color-text-light)!important;}' +
        '.kh-content h2{color:var(--color-text)!important;border-bottom:2px solid var(--color-accent)!important;}' +
        '.kh-content .sl-md-article h2{border-bottom:1px solid var(--color-border)!important;}' +
        '.kh-content h3{color:var(--color-text-secondary)!important;}.kh-content p{color:var(--color-text-secondary)!important;}' +
        /* 海报新闻的文字不参与正文两端对齐，日期回到中轴 */
        '.news-featured-info .news-featured-date,.news-featured-info .news-featured-title{text-align:center!important;text-align-last:center!important;text-indent:0!important;}' +
        '.news-latest-article-banner{display:flex;align-items:center;justify-content:space-between;gap:8px;max-width:680px;padding:10px 16px;margin:0 0 16px 0;background-color:var(--color-bg-subtle);border:1px solid var(--color-border);border-left:4px solid var(--color-accent);border-radius:0;text-decoration:none;text-align:left!important;text-indent:0!important;color:var(--color-text);}' +
        '.news-latest-badge{flex-shrink:0;padding:2px 8px;font-size:12px;font-weight:700;color:var(--color-bg);background-color:var(--color-accent);border-radius:0;}' +
        '.news-latest-title{flex:1 1 auto;min-width:0;font-size:15px;font-weight:600;color:var(--color-text);}' +
        '.news-latest-date{flex-shrink:0;font-size:12.5px;color:var(--color-text-light);}' +
        '.sl-heading-num{font-variant-numeric:tabular-nums;font-weight:700;color:var(--color-accent);margin-right:0.35em;}' +
        '.sl-math-block{display:block;text-align:center!important;text-align-last:center!important;text-indent:0!important;letter-spacing:normal!important;line-height:normal;margin:1em 0;overflow-x:auto;overflow-y:hidden;max-width:100%;}' +
        'mjx-container{display:inline-block;max-width:100%;overflow-x:auto;overflow-y:hidden;text-indent:0!important;letter-spacing:normal!important;line-height:normal;vertical-align:middle;}' +
        'mjx-container[display="true"]{display:block!important;width:100%;text-align:center!important;text-indent:0!important;margin:0.9em 0!important;}' +
        'mjx-container svg{display:inline;max-width:none!important;}' +
        '.sl-md-article mjx-container *{text-indent:0!important;letter-spacing:normal!important;}' +
        '.auto-toc-level-1{padding-left:10px;font-size:14px;font-weight:700;color:var(--color-text);}.auto-toc-level-2{padding-left:16px;font-size:13px;font-weight:600;}.auto-toc-level-3{padding-left:24px;font-size:12.2px;}.auto-toc-level-4{padding-left:32px;font-size:11.6px;}.auto-toc-level-5{padding-left:40px;font-size:11.1px;color:var(--color-text-light);}.auto-toc-level-6{padding-left:48px;font-size:10.6px;color:var(--color-text-light);}' +
        '#prelaunch-list:has(li)+.prelaunch-empty{display:none;}';
      document.head.appendChild(style);
    }
  };

  /* ========== FLOAT BUTTON FIX ========== */
  var FloatFix = {
    SVG_BTT: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
    SVG_NAV: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    init: function() {
      var btts = document.querySelectorAll('.float-button.back-to-top');
      for (var i = 0; i < btts.length; i++) {
        var btt = btts[i];
        if (!btt.querySelector('svg')) {
          if (!btt.getAttribute('aria-label')) btt.setAttribute('aria-label', '回到顶部');
          if (!btt.getAttribute('title')) btt.setAttribute('title', '回到顶部');
          btt.innerHTML = FloatFix.SVG_BTT;
        }
        var bttStyle = btt.getAttribute('style') || '';
        if (!btt.onclick && bttStyle.indexOf('relative') === -1) {
          btt.onclick = function() { window.scrollTo({top:0,behavior:'smooth'}); };
        }
      }
      var nhs = document.querySelectorAll('.float-button.nav-hub');
      for (var j = 0; j < nhs.length; j++) {
        var nh = nhs[j];
        if (!nh.querySelector('svg')) {
          if (!nh.getAttribute('aria-label')) nh.setAttribute('aria-label', '导航枢纽');
          if (!nh.getAttribute('title')) nh.setAttribute('title', '导航枢纽');
          nh.innerHTML = FloatFix.SVG_NAV;
        }
        var nhStyle = nh.getAttribute('style') || '';
        if (!nh.onclick && nhStyle.indexOf('relative') === -1) {
          nh.onclick = function() { window.open(ROOT + 'navigator.html','_blank'); };
        }
      }
    }
  };

  /* ========== MOBILE NAV TOGGLE ========== */
  var MobileNavToggle = {
    init: function() {
      var qn = $q('.quick-nav');
      if (!qn) return;
      var isMobile = window.innerWidth <= 768;
      if (!isMobile) return;
      var toggle = function(expand) {
        if (expand) {
          qn.classList.add('expanded');
          qn.style.width = '180px';
          qn.style.padding = '16px';
          var c = $q('.quick-nav-content', qn); if (c) c.style.display = 'block';
          var t = $q('.quick-nav-title', qn);
          if (t) { t.style.writingMode = 'horizontal-tb'; t.style.marginBottom = '16px'; t.style.paddingBottom = '8px'; t.style.borderBottom = '1px solid #e0e0e0'; }
          var h = $q('.quick-nav-hint', qn); if (h) h.style.display = 'none';
        } else {
          qn.classList.remove('expanded');
          qn.style.width = '32px';
          qn.style.padding = '8px 4px';
          var c = $q('.quick-nav-content', qn); if (c) c.style.display = 'none';
          var t = $q('.quick-nav-title', qn);
          if (t) { t.style.writingMode = 'vertical-rl'; t.style.marginBottom = '4px'; t.style.paddingBottom = '0'; t.style.borderBottom = 'none'; }
          var h = $q('.quick-nav-hint', qn); if (h) h.style.display = 'block';
        }
      };
      qn.addEventListener('click', function(ev) {
        if (qn.classList.contains('expanded')) toggle(false);
        else toggle(true);
      });
      document.addEventListener('click', function(ev) {
        if (qn.classList.contains('expanded') && !qn.contains(ev.target)) toggle(false);
      });
    }
  };

  /* ========== FLOAT CLOSE BUTTONS ========== */
  /* 旧版知识馆浮窗 / 语言切换浮窗（.kh-float-close / .lang-float-close）已并入
     分级提示构件 SlPop（见本文件 19 节），此处不再单独绑定关闭事件。 */

  /* ==========================================================================
     19. SlPop —— 分级提示构件（小弹窗 / 模态弹窗 / 轻提示）
     --------------------------------------------------------------------------
     等级：tip 提示（跟随配色）/ note 通知（绿）/ warn 警告（红）
     用法一（小弹窗，写在页面里）：
       <div class="sl-pop-stack"><div class="sl-pop sl-pop-tip" data-pop-key="kh">…</div></div>
       页脚「今日不再提示」复选框与关闭逻辑由本模块注入，容器缺省时自动补一个。
     用法二（模态弹窗）：给正文里的一块 .sl-pop 加 data-pop-modal，加载时搬进遮罩居中显示；
       未勾选「今日不再提示」而关闭时，原区块回到文档流，信息不丢（无 JS 时也直接可读）。
     用法三（轻提示）：SlPop.toast('文字', 'tip' | 'note' | 'warn')
     今日不再提示：localStorage 键 sl_pop-snooze = { 弹窗键: 'YYYY-M-D' }，
       只记当天，跨天自然失效；页面一直开到 0 点时由定时器就地放行。
     ========================================================================== */
  var SlPop = {
    LABEL: { tip: '提示', note: '通知', warn: '警告' },
    stack: null,
    day: '',
    /** 文案随页面语言切换（en/ 目录下的页面 lang="en"） */
    txt: function(zh, en) {
      var l = (document.documentElement.getAttribute('lang') || '').toLowerCase();
      return l.indexOf('en') === 0 ? en : zh;
    },
    init: function() {
      var self = this;
      this.day = this.today();
      var cards = $qa('.sl-pop[data-pop-key]');
      var floats = [];
      for (var i = 0; i < cards.length; i++) {
        if (cards[i].getAttribute('data-pop-modal') !== null) continue;
        floats.push(cards[i]);
      }
      for (var f = 0; f < floats.length; f++) this.wire(floats[f]);
      // 所有小弹窗一律收进同一个竖排容器（页面没写容器就补一个），避免各写 top 值互相压
      if (floats.length) {
        var st = this.ensureStack();
        for (var k = 0; k < floats.length; k++) {
          var c = floats[k];
          if (!c.closest('.sl-pop-stack') && !c.classList.contains('sl-pop-modal') && !c.classList.contains('sl-pop-toast')) st.appendChild(c);
        }
        this.bindDrag(st);
      }
      for (var m = 0; m < cards.length; m++) {
        if (cards[m].getAttribute('data-pop-modal') !== null) this.toModal(cards[m]);
      }
      this.refresh();
      // 0 点就地放行：不必刷新页面
      setTimeout(function() { self.rollDay(); }, this.msToMidnight() + 500);
      try {
        document.addEventListener('visibilitychange', function() { if (!document.hidden) self.rollDay(); });
      } catch (e) {}
    },
    /** 运行期追加一枚小弹窗（如交互反馈），同样接受「今日不再提示」与 0 点刷新 */
    card: function(opts) {
      var o = opts || {};
      if (!o.key) return null;
      var st = this.ensureStack();
      if ($q('.sl-pop[data-pop-key="' + o.key + '"]', st)) return null;
      var el = E('div');
      el.className = 'sl-pop sl-pop-' + (o.level || 'tip');
      el.setAttribute('data-pop-key', o.key);
      el.setAttribute('data-pop-title', o.title || '');
      el.innerHTML = '<div class="sl-pop-head"><span class="sl-pop-title"></span></div><div class="sl-pop-body"><p class="sl-pop-desc"></p></div>';
      el.querySelector('.sl-pop-title').textContent = o.title || this.LABEL[o.level] || '提示';
      el.querySelector('.sl-pop-desc').textContent = o.desc || '';
      if (o.href) {
        var a = E('a');
        a.className = 'sl-pop-link';
        a.href = o.href;
        a.textContent = o.linkText || '查看';
        el.querySelector('.sl-pop-body').appendChild(a);
      }
      st.appendChild(el);
      this.wire(el);
      this.stack.style.display = '';
      el.style.display = '';
      return el;
    },
    today: function() {
      var d = new Date();
      return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    },
    msToMidnight: function() {
      var n = new Date();
      var t = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1, 0, 0, 0);
      return t.getTime() - n.getTime();
    },
    rollDay: function() {
      var t = this.today();
      if (t === this.day) return;
      this.day = t;
      this.refresh();
      /* 跨过 0 点：模态弹窗也重新放行一次（昨天的「今日不再提示」不该继续管今天） */
      var mods = $qa('.sl-pop[data-pop-modal]');
      for (var i = 0; i < mods.length; i++) {
        var k = mods[i].getAttribute('data-pop-key');
        if (!k || this.snoozed(k)) continue;
        if ($q('.sl-pop-mask')) continue; /* 已经有一块弹窗开着就不重复弹 */
        mods[i].removeAttribute('data-pop-modal-opened');
        this.toModal(mods[i]);
      }
    },
    /** 该弹窗今天是否已被「今日不再提示」关掉 */
    snoozed: function(key) {
      var map = storageGet('pop-snooze', null);
      return !!(map && map[key] === this.day);
    },
    snooze: function(key) {
      var map = storageGet('pop-snooze', null) || {};
      map[key] = this.today();
      storageSet('pop-snooze', map);
    },
    unsnooze: function(key) {
      var map = storageGet('pop-snooze', null) || {};
      delete map[key];
      storageSet('pop-snooze', map);
    },
    ensureStack: function() {
      if (this.stack) return this.stack;
      var st = $q('.sl-pop-stack');
      if (!st) {
        st = E('div');
        st.className = 'sl-pop-stack';
        st.id = 'sl-pop-stack';
        document.body.appendChild(st);
      }
      this.stack = st;
      return st;
    },
    /** 绑定关闭按钮 + 注入「今日不再提示」页脚 */
    wire: function(card) {
      var self = this;
      var key = card.getAttribute('data-pop-key');
      if (!key || card.getAttribute('data-pop-wired') === 'true') return;
      card.setAttribute('data-pop-wired', 'true');
      var close = $q('.sl-pop-close', card);
      if (!close) {
        var head = $q('.sl-pop-head', card);
        if (!head) {
          head = E('div');
          head.className = 'sl-pop-head';
          var span = E('span');
          span.className = 'sl-pop-title';
          span.innerHTML = card.getAttribute('data-pop-title') || '提示';
          head.appendChild(span);
          card.insertBefore(head, card.firstChild);
        }
        close = E('button');
        close.type = 'button';
        close.className = 'sl-pop-close';
        close.title = '关闭';
        close.setAttribute('aria-label', '关闭');
        close.innerHTML = '&times;';
        head.appendChild(close);
      }
      var label = null;
      if (card.getAttribute('data-pop-snooze') !== 'off') {
        var foot = $q('.sl-pop-foot', card);
        if (!foot) {
          foot = E('div');
          foot.className = 'sl-pop-foot';
          card.appendChild(foot);
        }
        label = E('label');
        label.className = 'sl-pop-snooze';
        var box = E('input');
        box.type = 'checkbox';
        var txt = E('span');
        txt.innerHTML = this.txt('今日不再提示', "Don't show again today");
        label.appendChild(box);
        label.appendChild(txt);
        foot.appendChild(label);
      }
      close.addEventListener('click', function() {
        if (label && label.querySelector('input').checked) self.snooze(key);
        self.dismiss(card);
      });
    },
    /** 隐藏一个弹窗：小弹窗淡出后收起，模态弹窗连遮罩一起收 */
    dismiss: function(card) {
      card.classList.add('hidden');
      var wrap = card.closest('.sl-pop-mask');
      setTimeout(function() {
        card.style.display = 'none';
        if (wrap) { wrap.classList.remove('visible'); setTimeout(function() { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }, 240); }
      }, 260);
    },
    /** 按今日不再提示状态决定放行还是压住（模态来源块交给 toModal 自己管，不在这里显隐） */
    refresh: function() {
      var cards = $qa('.sl-pop[data-pop-key]');
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i], key = c.getAttribute('data-pop-key');
        if (c.classList.contains('sl-pop-modal')) continue;
        if (c.getAttribute('data-pop-modal') !== null) {
          if (this.snoozed(key)) c.style.display = 'none';
          continue;
        }
        if (this.snoozed(key)) {
          if (!c.classList.contains('hidden')) { c.classList.add('hidden'); c.style.display = 'none'; }
        } else {
          c.classList.remove('hidden');
          c.style.display = '';
        }
      }
      var stack = $q('.sl-pop-stack');
      if (stack) {
        var live = $qa('.sl-pop:not(.hidden)', stack);
        stack.style.display = live.length ? '' : 'none';
      }
    },
    /** 把文档流里的一块 .sl-pop 搬进居中模态弹窗 */
    toModal: function(card) {
      var self = this;
      var key = card.getAttribute('data-pop-key');
      if (!key || card.getAttribute('data-pop-modal-opened') === 'true') return;
      if (this.snoozed(key)) { card.style.display = 'none'; return; }
      card.setAttribute('data-pop-modal-opened', 'true');
      var level = 'tip';
      if (card.classList.contains('sl-pop-warn')) level = 'warn';
      else if (card.classList.contains('sl-pop-note')) level = 'note';
      var mask = E('div');
      mask.className = 'sl-pop-mask';
      var modal = E('div');
      modal.className = 'sl-pop sl-pop-modal sl-pop-' + level;
      modal.setAttribute('data-pop-key', key + '-modal');
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      var head = E('div');
      head.className = 'sl-pop-head';
      head.innerHTML = '<span class="sl-pop-title">' + (card.getAttribute('data-pop-title') || this.LABEL[level]) + '</span>' +
        '<span class="sl-pop-tag">' + this.LABEL[level] + '</span>';
      modal.appendChild(head);
      var body = E('div');
      body.className = 'sl-pop-body';
      var srcBody = $q('.sl-pop-body', card) || $q('.sl-pop-desc', card);
      body.innerHTML = srcBody ? srcBody.innerHTML : card.innerHTML;
      modal.appendChild(body);
      var foot = E('div');
      foot.className = 'sl-pop-foot';
      foot.innerHTML = '<label class="sl-pop-snooze"><input type="checkbox"><span></span></label><button type="button" class="sl-pop-btn"></button>';
      foot.querySelector('.sl-pop-snooze span').innerHTML = self.txt('关闭后今日不再提示', "Don't show again today");
      foot.querySelector('.sl-pop-btn').innerHTML = self.txt('知道了', 'Got it');
      modal.appendChild(foot);
      mask.appendChild(modal);
      document.body.appendChild(mask);
      requestAnimationFrame(function() { mask.classList.add('visible'); });
      var closeBtn = foot.querySelector('.sl-pop-btn');
      var checkBox = foot.querySelector('input');
      var shut = function() {
        if (checkBox.checked) self.snooze(key);
        mask.classList.remove('visible');
        card.style.display = checkBox.checked ? 'none' : '';
        setTimeout(function() { if (mask.parentNode) mask.parentNode.removeChild(mask); }, 240);
        document.removeEventListener('keydown', onKey);
      };
      var onKey = function(e) { if (e.key === 'Escape' || e.keyCode === 27) shut(); };
      closeBtn.addEventListener('click', shut);
      mask.addEventListener('click', function(e) { if (e.target === mask) shut(); });
      document.addEventListener('keydown', onKey);
      card.style.display = 'none';
    },
    /** 整摞小弹窗可拖走（拖动任一弹窗的页头生效） */
    bindDrag: function(stack) {
      var dragging = false, sx, sy, ix, iy;
      stack.addEventListener('mousedown', function(e) {
        var head = e.target.closest ? e.target.closest('.sl-pop-head') : null;
        if (!head) return;
        if (e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT' || e.target.tagName === 'LABEL' || e.target.tagName === 'A') return;
        var r = stack.getBoundingClientRect();
        dragging = true; sx = e.clientX; sy = e.clientY; ix = r.left; iy = r.top;
        stack.style.transition = 'none';
        stack.style.right = 'auto';
        stack.style.left = ix + 'px';
        stack.style.top = iy + 'px';
        e.preventDefault();
      });
      document.addEventListener('mousemove', function(e) {
        if (!dragging) return;
        var w = stack.offsetWidth, h = stack.offsetHeight;
        var x = Math.max(0, Math.min(window.innerWidth - w, ix + e.clientX - sx));
        var y = Math.max(0, Math.min(window.innerHeight - Math.min(h, 80), iy + e.clientY - sy));
        stack.style.left = x + 'px';
        stack.style.top = y + 'px';
      });
      document.addEventListener('mouseup', function() {
        if (!dragging) return;
        dragging = false;
        stack.style.transition = '';
      });
    },
    /** 轻提示：三等级通用，1.5 秒自动收 */
    toast: function(msg, level) {
      var lv = this.LABEL[level] ? level : 'tip';
      var ex = $q('.sl-pop-toast');
      if (ex && ex.parentNode) ex.parentNode.removeChild(ex);
      var t = E('div');
      t.className = 'sl-pop-toast sl-pop-' + lv;
      t.setAttribute('role', 'status');
      t.textContent = msg;
      document.body.appendChild(t);
      requestAnimationFrame(function() { t.classList.add('visible'); });
      setTimeout(function() {
        t.classList.remove('visible');
        setTimeout(function() { if (t.parentNode) t.parentNode.removeChild(t); }, 320);
      }, 1500);
    }
  };

  /* ========== 20. NavTrail —— 顶栏返回上一页 / 前进到刚才那一页 ==========
     站点大量链接以新标签打开，浏览器历史在新标签里是空的，所以自己记一条足迹：
     sessionStorage 存 { list:[{u,t}], idx }，新标签的首条由 document.referrer 补齐。
     能走浏览器历史时优先走（滚动位置与缓存都在），否则直接导航到记录的那一页。 */
  var NavTrail = {
    t: null,
    url: function() { return location.pathname + location.search; },
    short: function(s) { return String(s || '').replace(/^\s*牧羊人图书馆\s*-\s*/, '').replace(/^Shepherd's Library\s*-\s*/, ''); },
    read: function() {
      try { return JSON.parse(sessionStorage.getItem('sl_nav_trail') || 'null'); } catch (e) { return null; }
    },
    write: function(v) {
      try { sessionStorage.setItem('sl_nav_trail', JSON.stringify(v)); } catch (e) {}
    },
    currentTitle: function() { return this.short(document.title); },
    init: function() {
      var cur = this.url();
      var t = this.read();
      if (!t || !t.list || !t.list.length) {
        t = { list: [], idx: -1 };
        var ref = '';
        try {
          if (document.referrer) {
            var r = document.createElement('a');
            r.href = document.referrer;
            if (r.origin === location.origin && r.pathname + r.search !== cur) ref = r.pathname + r.search;
          }
        } catch (e) {}
        if (ref) { t.list.push({ u: ref, t: '' }); t.idx = 0; }
        t.list.push({ u: cur, t: this.currentTitle() });
        t.idx = t.list.length - 1;
      } else {
        if (t.idx > 0 && t.list[t.idx - 1] && t.list[t.idx - 1].u === cur) {
          t.idx -= 1;
        } else if (t.list[t.idx + 1] && t.list[t.idx + 1].u === cur) {
          t.idx += 1;
        } else if (t.list[t.idx] && t.list[t.idx].u === cur) {
          /* 同页刷新 */
        } else {
          t.list = t.list.slice(0, t.idx + 1);
          t.list.push({ u: cur, t: this.currentTitle() });
          if (t.list.length > 30) t.list.shift();
          t.idx = t.list.length - 1;
        }
      }
      this.write(t);
      this.t = t;
      // 浏览器前进/后退常走 bfcache，脚本不会重跑：页面重新显示时补记一次足迹
      if (!NavTrail._bound) {
        NavTrail._bound = true;
        window.addEventListener('pageshow', function() {
          try { NavTrail.init(); NavTrail.sync(); } catch (e) {}
        });
      }
    },
    target: function(delta) {
      if (!this.t) return null;
      var i = this.t.idx + delta;
      if (i < 0 || i >= this.t.list.length) return null;
      return this.t.list[i];
    },
    go: function(delta) {
      var to = this.target(delta);
      if (!to) return;
      if (delta < 0 && history.length > 1) {
        history.back();
        return;
      }
      if (delta > 0 && history.length > 1) {
        /* 浏览器历史里未必还有前进位（用户可能手工改过地址），探一次不中就直接导航 */
        var from = location.href;
        history.forward();
        setTimeout(function() {
          if (location.href === from) location.href = to.u;
        }, 320);
        return;
      }
      location.href = to.u;
    },
    render: function() {
      var bar = $q('#sl-topbar');
      if (!bar || $q('.sl-trail')) return;
      var self = this;
      var wrap = E('div');
      wrap.className = 'sl-trail';
      var mk = function(delta, label, svg) {
        var b = E('button');
        b.type = 'button';
        b.className = 'sl-trail-btn';
        b.innerHTML = svg;
        b.setAttribute('data-dir', String(delta));
        b.onclick = function(ev) { if (ev) ev.stopPropagation(); self.go(delta); };
        return b;
      };
      var backSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>';
      var fwdSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5 16 12l-6.5 6.5"/></svg>';
      var back = mk(-1, '返回上一页', backSvg);
      var fwd = mk(1, '前进', fwdSvg);
      wrap.appendChild(back);
      wrap.appendChild(fwd);
      var brand = $q('.sl-brand', bar);
      if (brand && brand.nextSibling) bar.insertBefore(wrap, brand.nextSibling);
      else if (brand) bar.appendChild(wrap);
      this.sync();
    },
    sync: function() {
      var bar = $q('#sl-topbar');
      if (!bar) return;
      var btns = $qa('.sl-trail-btn', bar);
      for (var i = 0; i < btns.length; i++) {
        var d = parseInt(btns[i].getAttribute('data-dir'), 10);
        var to = this.target(d);
        if (to) {
          btns[i].removeAttribute('disabled');
          var nm = to.t || to.u.replace(/^.*\//, '').replace(/\.html$/, '');
          btns[i].title = (d < 0 ? '返回上一页：' : '前进到刚才的页面：') + nm;
        } else {
          btns[i].setAttribute('disabled', 'disabled');
          btns[i].title = d < 0 ? '没有可返回的上一页（本页在新标签中打开）' : '没有可前进的页面';
        }
      }
    }
  };

  /* ========== 21. KhSide —— 知识馆侧边栏收缩 ========== */
  var KhSide = {
    KEY: 'sl_kh-side-off',
    init: function() {
      var side = $q('.kh-sidebar');
      if (!side) return;
      var self = this;
      var off = false;
      try { off = sessionStorage.getItem(this.KEY) === '1'; } catch (e) {}
      this.set(off, true);
      var tog = E('button');
      tog.type = 'button';
      tog.className = 'kh-side-toggle';
      tog.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>';
      tog.onclick = function(ev) { if (ev) ev.stopPropagation(); self.set(!document.documentElement.classList.contains('kh-side-off')); };
      side.appendChild(tog);
      var tab = E('button');
      tab.type = 'button';
      tab.className = 'kh-side-tab';
      tab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5 16 12l-6.5 6.5"/></svg>';
      tab.title = '展开侧栏';
      tab.onclick = function(ev) { if (ev) ev.stopPropagation(); self.set(false); };
      document.body.appendChild(tab);
    },
    set: function(off, silent) {
      document.documentElement.classList.toggle('kh-side-off', !!off);
      try { sessionStorage.setItem(this.KEY, off ? '1' : '0'); } catch (e) {}
      var tog = $q('.kh-side-toggle');
      if (tog) {
        tog.title = off ? '展开侧栏' : '收起侧栏';
        tog.setAttribute('aria-label', off ? '展开侧栏' : '收起侧栏');
      }
      if (!silent) {
        try { SlPop.toast(off ? '侧栏已收起' : '侧栏已展开', 'tip'); } catch (e) {}
      }
    }
  };

  /* ========== NEWS SORTER ========== */
  var NewsSorter = {
    parseDate: function(str) {
      if (!str) return 0;
      str = String(str).trim();
      var m = str.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})[/-](\d{1,2})[:/](\d{1,2})$/);
      if (m) return new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10), parseInt(m[4], 10), parseInt(m[5], 10)).getTime();
      m = str.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})\s+(\d{1,2}):(\d{1,2})$/);
      if (m) return new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10), parseInt(m[4], 10), parseInt(m[5], 10)).getTime();
      m = str.match(/^(\d{4})年(\d{1,2})月(\d{1,2})日(?:\s*(\d{1,2})(?:时|:)(\d{1,2})分?)?$/);
      if (m) {
        var h = m[4] ? parseInt(m[4], 10) : 0;
        var min = m[5] ? parseInt(m[5], 10) : 0;
        return new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10), h, min).getTime();
      }
      m = str.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/);
      if (m) return new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10)).getTime();
      var t = new Date(str).getTime();
      return isNaN(t) ? 0 : t;
    },
    getItemTime: function(el) {
      // 优先获取发布时间；若为旧文章无发布时间，以创建时间为准
      var pub = el.getAttribute('data-publish-date');
      if (pub) {
        var tPub = this.parseDate(pub);
        if (tPub) return tPub;
      }
      var create = el.getAttribute('data-create-date') || el.getAttribute('data-date');
      if (create) {
        var tCreate = this.parseDate(create);
        if (tCreate) return tCreate;
      }
      var dateSpan = el.querySelector('.card-date, .news-list-item-date');
      if (dateSpan && dateSpan.textContent) {
        return this.parseDate(dateSpan.textContent);
      }
      return 0;
    },
    init: function() {
      var self = this;
      var list = $('news-text-list');
      if (list) {
        var cards = Array.from(list.querySelectorAll('.news-featured-text-card'));
        if (cards.length > 1) {
          cards.sort(function(a, b) {
            return self.getItemTime(b) - self.getItemTime(a);
          });
          cards.forEach(function(c) { list.appendChild(c); });
        }
      }

      var newsItems = Array.from(document.querySelectorAll('.news-list-item-text-only, .news-list-item'));
      if (newsItems.length > 1 && newsItems[0].parentElement) {
        var parent = newsItems[0].parentElement;
        var sameParent = newsItems.every(function(it) { return it.parentElement === parent; });
        if (sameParent) {
          newsItems.sort(function(a, b) {
            return self.getItemTime(b) - self.getItemTime(a);
          });
          newsItems.forEach(function(it) { parent.appendChild(it); });
        }
      }
    }
  };

  /* ========== READING PROGRESS BAR ========== */
  var ReadingProgress = {
    bar: null,
    init: function() {
      var main = $q('.kh-main') || $q('#main-content') || $q('main');
      if (!main) return;
      this.bar = E('div');
      this.bar.id = 'sl-reading-progress';
      document.body.appendChild(this.bar);
      window.addEventListener('scroll', this.update.bind(this), { passive: true });
      this.update();
    },
    update: function() {
      if (!this.bar) return;
      var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      var docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      var pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      this.bar.style.width = pct + '%';
    }
  };

  /* ========== SEARCH HIGHLIGHT ========== */
  var SearchHighlight = {
    init: function() {
      var params = new URLSearchParams(location.search);
      var q = params.get('q');
      if (!q || !q.trim()) return;
      q = decodeURIComponent(q).trim();
      this.highlight(q);
      if (history.replaceState) {
        history.replaceState(null, '', location.pathname);
      }
    },
    highlight: function(q) {
      var main = $q('.kh-main') || $q('#main-content') || $q('main') || $q('.content-main') || document.body;
      if (!main) return;
      var walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, null, false);
      var nodes = [];
      while (walker.nextNode()) {
        if (walker.currentNode.parentNode &&
            !['SCRIPT','STYLE','TEXTAREA','INPUT','SELECT','MARK','CODE','PRE'].includes(walker.currentNode.parentNode.tagName)) {
          nodes.push(walker.currentNode);
        }
      }
      for (var i = 0; i < nodes.length; i++) {
        var node = nodes[i];
        var text = node.textContent;
        if (text.toLowerCase().indexOf(q.toLowerCase()) === -1) continue;
        var idx = text.toLowerCase().indexOf(q.toLowerCase());
        var before = document.createTextNode(text.substring(0, idx));
        var mark = E('mark');
        mark.className = 'sl-highlight';
        mark.textContent = text.substring(idx, idx + q.length);
        var after = document.createTextNode(text.substring(idx + q.length));
        var parent = node.parentNode;
        parent.insertBefore(before, node);
        parent.insertBefore(mark, node);
        parent.insertBefore(after, node);
        parent.removeChild(node);
        if (i === 0 && mark.scrollIntoView) {
          setTimeout(function() { mark.scrollIntoView({block:'center'}); }, 300);
        }
      }
    }
  };

  /* ========== TOC FLOAT (悬浮目录按钮) ========== */
  var TocFloat = {
    btn: null,
    panel: null,
    tocEl: null,
    visible: false,
    init: function() {
      this.tocEl = $('auto-toc');
      if (!this.tocEl) return;
      this.btn = E('button');
      this.btn.id = 'sl-toc-float-btn';
      this.btn.className = 'sl-toc-float-btn';
      this.btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>';
      this.btn.title = '\u76ee\u5f55';
      this.btn.setAttribute('type', 'button');
      document.body.appendChild(this.btn);

      this.panel = E('div');
      this.panel.id = 'sl-toc-float-panel';
      this.panel.className = 'sl-toc-float-panel';

      var tocList = $('toc-list');
      if (tocList) {
        this.panel.innerHTML = '<div class="sl-toc-panel-header"><span>\u76ee\u5f55</span><button type="button" class="sl-toc-panel-close">&times;</button></div>';
        var clone = tocList.cloneNode(true);
        clone.id = 'toc-clone-list';
        this.panel.appendChild(clone);
      }

      document.body.appendChild(this.panel);

      var self = this;
      this.btn.addEventListener('click', function() { self.toggle(); });
      var closeBtn = this.panel.querySelector('.sl-toc-panel-close');
      if (closeBtn) closeBtn.addEventListener('click', function() { self.hide(); });

      document.addEventListener('click', function(e) {
        if (self.visible && !self.panel.contains(e.target) && e.target !== self.btn) {
          self.hide();
        }
      });

      var tocLinks = this.panel.querySelectorAll('.auto-toc-link');
      for (var k = 0; k < tocLinks.length; k++) {
        (function(link) {
          link.addEventListener('click', function(ev) {
            ev.preventDefault();
            var tid = link.getAttribute('href').substring(1);
            var el = document.getElementById(tid);
            if (el) {
              var off = el.getBoundingClientRect().top + window.pageYOffset - 18;
              window.scrollTo({ top: off, behavior: 'smooth' });
            }
            var act = $qa('.auto-toc-link.active');
            for (var m = 0; m < act.length; m++) act[m].classList.remove('active');
            link.classList.add('active');
            var origLink = $q('.auto-toc-list .auto-toc-link[href="#' + tid + '"]');
            if (origLink) origLink.classList.add('active');
            self.hide();
          });
        })(tocLinks[k]);
      }

      window.addEventListener('scroll', function() {
        if (!self.tocEl) return;
        var rect = self.tocEl.getBoundingClientRect();
        if (rect.top < 60) {
          self.btn.classList.add('visible');
        } else {
          self.btn.classList.remove('visible');
          if (self.visible) self.hide();
        }
      }, { passive: true });
      self.btn.classList.add('visible');
    },
    toggle: function() {
      this.visible ? this.hide() : this.show();
    },
    show: function() {
      this.visible = true;
      this.panel.classList.add('visible');
      this.btn.classList.add('active');
      this.syncActive();
    },
    hide: function() {
      this.visible = false;
      this.panel.classList.remove('visible');
      this.btn.classList.remove('active');
    },
    syncActive: function() {
      var curActive = $q('.auto-toc-list .auto-toc-link.active');
      if (!curActive) return;
      var href = curActive.getAttribute('href');
      var cloneActive = this.panel.querySelector('.auto-toc-link[href="' + href + '"]');
      if (cloneActive) {
        var allClone = this.panel.querySelectorAll('.auto-toc-link.active');
        for (var i = 0; i < allClone.length; i++) allClone[i].classList.remove('active');
        cloneActive.classList.add('active');
        cloneActive.scrollIntoView({ block: 'nearest' });
      }
    }
  };

  /* ========== 17. SITE PREF (主题 / 字体 / 阅读排版) ========== */
  /* 偏好存于 localStorage（sl_site-pref），明暗模式与原有 Theme 模块共用 sl_theme 键；
     配色由 css/library-refit.css 通过 html 的 data-sl-* 属性选择器生效 */
  var PALETTES = [
    { key: 'classic', label: '经馆', dot: '#2c3e50', desc: '靛青墨黑，贴近原站' },
    { key: 'parchment', label: '羊皮纸', dot: '#7a4f22', desc: '旧书暖调，米黄纸色' },
    { key: 'moonlit', label: '月白', dot: '#2f5d7c', desc: '冷灰学术，克制清爽' },
    { key: 'forest', label: '林间', dot: '#2e5b3f', desc: '松叶绿，安静耐读' },
    { key: 'plum', label: '梅雨', dot: '#6a3d7d', desc: '绛紫墨，书斋气质' },
    { key: 'night', label: '夜读', dot: '#c9a227', desc: '低亮暖黑，深夜护眼' }
  ];
  var TYPES = [
    { key: 'sans', label: '无衬线', font: null, desc: '系统黑体，屏幕默认' },
    { key: 'songti', label: '系统宋体', font: null, desc: '思源宋体/宋体，本地无需下载' },
    { key: 'notoserif', label: '思源宋体', font: ['@fontsource/noto-serif-sc@5/400.css', '@fontsource/noto-serif-sc@5/700.css'], desc: 'Noto Serif SC（SIL OFL）' },
    { key: 'sourceserif', label: 'Source Serif', font: ['@fontsource/source-serif-4@5/400.css', '@fontsource/source-serif-4@5/600.css', '@fontsource/source-serif-4@5/700.css'], desc: '拉丁文用 Source Serif 4' },
    { key: 'garamond', label: 'Garamond', font: ['@fontsource/eb-garamond@5/400.css', '@fontsource/eb-garamond@5/600.css', '@fontsource/eb-garamond@5/700.css'], desc: 'EB Garamond（SIL OFL）老书卷气' }
  ];
  var SIZES = [{ key: 'compact', label: '紧凑' }, { key: 'normal', label: '标准' }, { key: 'large', label: '偏大' }, { key: 'xlarge', label: '特大' }];
  var MEASURES = [{ key: 'narrow', label: '窄栏' }, { key: 'normal', label: '标准' }, { key: 'wide', label: '宽栏' }, { key: 'full', label: '全宽' }];
  var FONT_CDN = 'https://cdn.jsdelivr.net/npm/';

  var SitePref = {
    pref: { palette: 'classic', type: 'songti', size: 'normal', measure: 'normal', indent: true },
    init: function() {
      var self = this;
      var saved = storageGet('site-pref', null);
      if (saved && typeof saved === 'object') {
        for (var k in this.pref) { if (saved[k] !== undefined) this.pref[k] = saved[k]; }
      }
      this.apply();
      // 跟随系统明暗时，监听系统偏好变化
      try {
        var mq = window.matchMedia('(prefers-color-scheme: dark)');
        var onChange = function() { if (storageGet('theme', 'system') === 'system') self.apply(); };
        if (mq.addEventListener) mq.addEventListener('change', onChange);
        else if (mq.addListener) mq.addListener(onChange);
      } catch (e) {}
      // 与原主题浮动按钮保持一致：它切换模式后同步刷新 data-sl-variant
      var origApply = Theme.apply;
      Theme.apply = function(t) { origApply.call(Theme, t); SitePref.applyVariant(); };
    },
    /** 写入偏好并重绘 */
    set: function(key, val) {
      this.pref[key] = val;
      storageSet('site-pref', this.pref);
      this.apply();
    },
    setMode: function(m) {
      storageSet('theme', m);
      Theme.cur = m;
      Theme.apply(m);
    },
    /** 明暗变体：由 sl_theme（system/light/dark）推导，夜间调色板由 CSS 变量切换 */
    applyVariant: function() {
      var m = storageGet('theme', 'system');
      var dark = m === 'dark' || (m === 'system' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
      document.documentElement.setAttribute('data-sl-variant', dark ? 'dark' : 'light');
    },
    apply: function() {
      var h = document.documentElement;
      h.setAttribute('data-sl-palette', this.pref.palette);
      h.setAttribute('data-sl-type', this.pref.type);
      h.setAttribute('data-sl-size', this.pref.size);
      h.setAttribute('data-sl-measure', this.pref.measure);
      h.setAttribute('data-sl-indent', this.pref.indent ? 'on' : 'off');
      this.applyVariant();
      this.loadFont();
    },
    /** 按需加载免版权字体（本地字体方案不联网） */
    loadFont: function() {
      var t = null;
      for (var i = 0; i < TYPES.length; i++) { if (TYPES[i].key === this.pref.type) t = TYPES[i]; }
      if (!t || !t.font) return;
      for (var j = 0; j < t.font.length; j++) {
        var href = FONT_CDN + t.font[j];
        if ($q('link[data-sl-font="' + href + '"]')) continue;
        var l = E('link');
        l.rel = 'stylesheet';
        l.href = href;
        l.setAttribute('data-sl-font', href);
        document.head.appendChild(l);
      }
    },
    reset: function() {
      this.pref = { palette: 'classic', type: 'songti', size: 'normal', measure: 'normal', indent: true };
      storageSet('site-pref', this.pref);
      this.setMode('system');
      this.apply();
    }
  };

  /* ========== 18. TOP BAR（全站冻结顶栏：logo + 文字 + 可下拉菜单） ========== */
  var CONTACT_ICON_SVG =
    '<svg class="sl-menu-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<path d="M2.6 7.2h12.2v9.6H2.6z"/>' +
    '<path d="M2.6 7.2 8.7 12l6.1-4.8"/>' +
    '<path d="M14.6 3.2h6.8v5.2h-2.4l-2.4 2.1V8.4h-2z"/>' +
    '<circle cx="18" cy="5.8" r="0.7" class="sl-contact-icon-fill"/>' +
    '</svg>';

  function channelIcon(key) {
    var k = String(key || '').toLowerCase();
    if (k.indexOf('qq') === 0) return '<svg class="sl-contact-icon" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="10.5" rx="6" ry="7.5"/><path d="M8.6 17.2 6.8 20.6M15.4 17.2l1.8 3.4"/><circle cx="9.8" cy="8.8" r="1" class="sl-contact-icon-fill"/><circle cx="14.2" cy="8.8" r="1" class="sl-contact-icon-fill"/></svg>';
    if (k.indexOf('wechat') > -1 || k.indexOf('wx') > -1) return '<svg class="sl-contact-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.4 3.6c-3.8 0-6.9 2.5-6.9 5.6 0 1.8 1 3.4 2.6 4.4l-.7 2.1 2.4-1.3c.8.2 1.7.4 2.6.4"/><path d="M15.2 8.9c3.4 0 6.1 2.2 6.1 5 0 1.6-.9 3-2.3 3.9l.6 1.8-2-.9c-.7.2-1.5.3-2.4.3-3.4 0-6.1-2.2-6.1-5s2.7-5.1 6.1-5.1z"/></svg>';
    if (k.indexOf('face') > -1) return '<svg class="sl-contact-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.4" y="3.4" width="17.2" height="17.2"/><path d="M14.8 7.6h-1.6c-1.1 0-1.8.7-1.8 1.8v1.4h3.2l-.4 3h-2.8v6"/></svg>';
    if (k.indexOf('mail') > -1 || k.indexOf('email') > -1) return '<svg class="sl-contact-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.8" y="5.4" width="18.4" height="13.2"/><path d="M2.8 5.4 12 13l9.2-7.6"/></svg>';
    return '<svg class="sl-contact-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.6"/><path d="M3.6 12h16.8M12 3.6c2.4 2.3 3.6 5.1 3.6 8.4S14.4 18.1 12 20.4c-2.4-2.3-3.6-5.1-3.6-8.4S9.6 5.9 12 3.6z"/></svg>';
  }

  var TopBar = {
    el: null,
    root: '',
    contact: null,
    init: function() {
      if ($q('#sl-topbar')) return;
      if ($q('[data-sl-no-topbar]')) return;
      var script = $q('script[src*="library-dynamic.js"]');
      if (script && script.src) {
        this.root = script.src.replace(/js\/library-dynamic\.js(\?.*)?$/, '');
      } else {
        this.root = location.origin + (location.pathname.indexOf('/library') > -1 ? '/' : '/');
      }
      this.ensureCss();
      this.build();
      this.bind();
      this.loadContact();
      document.documentElement.classList.add('sl-topbar-on');
    },
    /** 少数早期导入页未引用 refit 样式表（无 style.css），运行时补挂，确保全站冻结顶栏与主题可用 */
    ensureCss: function() {
      if ($q('link[data-sl-refit]') || $q('link[href*="library-refit.css"]')) return;
      var l = E('link');
      l.rel = 'stylesheet';
      l.href = this.root + 'css/library-refit.css';
      l.setAttribute('data-sl-refit', '');
      document.head.appendChild(l);
    },
    url: function(p) { return this.root + p; },
    /** 顶栏内的站内搜索入口：复用既有 Search 模块的浮层 */
    searchItem: function() {
      var b = E('button');
      b.type = 'button';
      b.className = 'sl-panel-item';
      b.innerHTML = '<span>站内搜索</span><span class="sl-panel-item-desc">快捷键 Ctrl/Command + K</span>';
      b.onclick = function(ev) {
        ev.stopPropagation();
        TopBar.closeAll();
        try { Search.toggle(); } catch (e) {}
      };
      return b;
    },
    item: function(href, label, desc) {
      var a = E('a');
      a.className = 'sl-panel-item';
      a.href = href;
      a.innerHTML = '<span>' + label + '</span>' + (desc ? '<span class="sl-panel-item-desc">' + desc + '</span>' : '');
      return a;
    },
    menu: function(label, iconSvg, panelCls, buildPanel) {
      var wrap = E('div');
      wrap.className = 'sl-menu';
      wrap.setAttribute('data-open', 'false');
      var btn = E('button');
      btn.type = 'button';
      btn.className = 'sl-menu-btn';
      btn.innerHTML = (iconSvg || '') + '<span>' + label + '</span>';
      btn.setAttribute('aria-expanded', 'false');
      var panel = E('div');
      panel.className = 'sl-panel ' + (panelCls || '');
      buildPanel(panel);
      btn.onclick = function(ev) {
        ev.stopPropagation();
        var open = wrap.getAttribute('data-open') === 'true';
        TopBar.closeAll();
        if (!open) { wrap.setAttribute('data-open', 'true'); btn.setAttribute('aria-expanded', 'true'); }
      };
      panel.onclick = function(ev) { ev.stopPropagation(); };
      wrap.appendChild(btn);
      wrap.appendChild(panel);
      return wrap;
    },
    build: function() {
      var self = this;
      var bar = E('div');
      bar.className = 'sl-topbar';
      bar.id = 'sl-topbar';
      bar.setAttribute('data-menu', 'closed');

      var brand = E('a');
      brand.className = 'sl-brand';
      brand.href = this.url('index.html');
      brand.innerHTML =
        '<img class="sl-brand-img" src="' + this.url('image/logo.png') + '" alt="牧羊人图书馆">' +
        '<span class="sl-brand-text"><span class="sl-brand-name">牧羊人图书馆</span>' +
        '<span class="sl-brand-sub">Shepherd&#39;s Library &#183; &#23384;&#25918;&#25152;&#26377;&#30693;&#35782;&#20043;&#22320;</span></span>';

      var burger = E('button');
      burger.type = 'button';
      burger.className = 'sl-burger';
      burger.setAttribute('aria-label', '菜单');
      burger.innerHTML = '<span></span><span></span><span></span>';
      burger.onclick = function(ev) {
        ev.stopPropagation();
        var open = bar.getAttribute('data-menu') === 'open';
        bar.setAttribute('data-menu', open ? 'closed' : 'open');
      };

      var nav = E('nav');
      nav.className = 'sl-nav';

      nav.appendChild(this.menu('导航', '', 'sl-panel-left', function(p) {
        p.appendChild(self.head('在图书馆中移动'));
        p.appendChild(self.searchItem());
        p.appendChild(self.item(self.url('index.html'), '图书馆主页', '新闻与前情提要'));
        p.appendChild(self.item(self.url('navigator.html'), '导航枢纽', '全站页面索引'));
        p.appendChild(self.item(self.url('library/library.html'), '文章总目录', '按分类浏览'));
        p.appendChild(self.item(self.url('news.html'), '新闻栏', '最新动态'));
        p.appendChild(self.item(self.url('knowledge-hall/index.html'), '知识馆', '现象 / 可回忆 / 可追溯'));
        p.appendChild(self.item(self.url('library/intro.html'), '图书馆入门', ''));
        p.appendChild(self.item(self.url('library/rule.html'), '图书馆规则', ''));
        p.appendChild(self.item(self.url('library/feature.html'), '图书馆功能', ''));
      }));

      nav.appendChild(this.menu('馆藏', '', '', function(p) {
        p.appendChild(self.head('按文章分类进入'));
        p.appendChild(self.item(self.url('library/library.html#section-3-1'), '普通文章', '录音 / 手写 / 信息'));
        p.appendChild(self.item(self.url('library/works/index.html'), '作品文章', '小说与连载'));
        p.appendChild(self.item(self.url('library/library.html#section-3-3'), '杂物文章', '练习与笔记'));
        p.appendChild(self.item(self.url('library/library.html#section-3-4'), '测试文章', '实验性内容'));
        p.appendChild(self.item(self.url('library/article-registry.html'), '文章登记表', '收录台账'));
        p.appendChild(self.item(self.url('library/visual-components.html'), '视觉组件标准', '排版构件参考'));
      }));

      nav.appendChild(this.menu('主题', '', 'sl-panel-wide', function(p) { self.buildThemePanel(p); }));
      nav.appendChild(this.menu('联系', CONTACT_ICON_SVG, '', function(p) { self.buildContactPanel(p); }));

      bar.appendChild(brand);
      bar.appendChild(burger);
      bar.appendChild(nav);
      document.body.insertBefore(bar, document.body.firstChild);
      this.el = bar;
    },
    head: function(text) {
      var d = E('div');
      d.className = 'sl-panel-title';
      d.innerHTML = text;
      return d;
    },
    group: function(label, items, get, set) {
      var wrap = E('div');
      wrap.className = 'sl-opt-group';
      var lab = E('div');
      lab.className = 'sl-opt-label';
      lab.innerHTML = label;
      wrap.appendChild(lab);
      var row = E('div');
      row.className = 'sl-opt-row';
      for (var i = 0; i < items.length; i++) {
        (function(it) {
          var b = E('button');
          b.type = 'button';
          b.className = 'sl-chip' + (it.dot ? ' sl-swatch' : '');
          if (it.dot) b.style.setProperty('--sl-dot', it.dot);
          b.innerHTML = (it.label || it.key) + (it.desc ? '' : '');
          b.title = it.desc || '';
          b.setAttribute('aria-pressed', get() === it.key ? 'true' : 'false');
          b.onclick = function() {
            set(it.key);
            TopBar.refreshPanels();
          };
          row.appendChild(b);
        })(items[i]);
      }
      wrap.appendChild(row);
      return wrap;
    },
    buildThemePanel: function(p) {
      p.appendChild(this.head('阅读样式（保存在本机浏览器）'));
      var self = this;
      p.appendChild(this.group('配色', PALETTES, function() { return SitePref.pref.palette; }, function(v) { SitePref.set('palette', v); }));
      p.appendChild(this.group('明暗', [
        { key: 'system', label: '跟随系统' }, { key: 'light', label: '浅色' }, { key: 'dark', label: '深色' }
      ], function() { return storageGet('theme', 'system'); }, function(v) { SitePref.setMode(v); }));
      p.appendChild(this.group('字体（免版权）', TYPES, function() { return SitePref.pref.type; }, function(v) { SitePref.set('type', v); }));
      p.appendChild(this.group('字号', SIZES, function() { return SitePref.pref.size; }, function(v) { SitePref.set('size', v); }));
      p.appendChild(this.group('行宽', MEASURES, function() { return SitePref.pref.measure; }, function(v) { SitePref.set('measure', v); }));

      var indentWrap = E('div');
      indentWrap.className = 'sl-opt-group';
      var lab = E('div');
      lab.className = 'sl-opt-label';
      lab.innerHTML = '段落';
      indentWrap.appendChild(lab);
      var row = E('div');
      row.className = 'sl-opt-row';
      var toggle = E('button');
      toggle.type = 'button';
      toggle.className = 'sl-chip';
      toggle.innerHTML = '首行缩进两字';
      toggle.setAttribute('aria-pressed', SitePref.pref.indent ? 'true' : 'false');
      toggle.onclick = function() {
        SitePref.set('indent', !SitePref.pref.indent);
        TopBar.refreshPanels();
      };
      row.appendChild(toggle);
      indentWrap.appendChild(row);
      p.appendChild(indentWrap);

      var foot = E('div');
      foot.className = 'sl-opt-foot';
      var hint = E('span');
      hint.className = 'sl-panel-item-desc';
      hint.innerHTML = '仅影响本机显示';
      var reset = E('button');
      reset.type = 'button';
      reset.className = 'sl-link-btn';
      reset.innerHTML = '恢复默认';
      reset.onclick = function() { SitePref.reset(); self.refreshPanels(); };
      foot.appendChild(hint);
      foot.appendChild(reset);
      p.appendChild(foot);
    },
    buildContactPanel: function(p) {
      p.appendChild(this.head('联系作者'));
      p.setAttribute('data-sl-contact', '');
      this.renderContact(p);
    },
    renderContact: function(p) {
      var panel = p || $q('#sl-topbar .sl-panel[data-sl-contact]');
      if (!panel) return;
      panel.innerHTML = '';
      panel.appendChild(this.head('联系作者'));
      var list = this.contact || [];
      var shown = 0;
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (!c || c.label === undefined) continue;
        shown++;
        var item = E('div');
        item.className = 'sl-contact-item';
        var head = E('div');
        head.className = 'sl-contact-head';
        head.innerHTML = channelIcon(c.key) + '<span class="sl-contact-name"></span>';
        head.querySelector('.sl-contact-name').innerHTML = c.label || c.key;
        item.appendChild(head);
        if (c.url) {
          var a = E('a');
          a.className = 'sl-contact-value';
          a.href = c.url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.innerHTML = c.value || c.url;
          item.appendChild(a);
        } else if (c.value) {
          var b = E('button');
          b.type = 'button';
          b.className = 'sl-contact-value';
          b.innerHTML = c.value;
          b.title = '点击复制';
          b.onclick = function(text) {
            return function() { TopBar.copy(text, this); };
          }(c.value);
          item.appendChild(b);
        }
        if (c.note) {
          var n = E('div');
          n.className = 'sl-contact-note';
          n.innerHTML = c.note;
          item.appendChild(n);
        }
        panel.appendChild(item);
      }
      if (!shown) {
        var empty = E('div');
        empty.className = 'sl-contact-empty';
        empty.innerHTML = '作者尚未在 SlyWrite 中设置联系方式。可在 App「设置 - 站点配置 - 网站联系方式」中填写，约 1-2 分钟后显示在此处。';
        panel.appendChild(empty);
      }
    },
    copy: function(text, btn) {
      var done = function() {
        if (!btn) return;
        var old = btn.innerHTML;
        btn.innerHTML = '已复制';
        setTimeout(function() { btn.innerHTML = old; }, 1400);
      };
      var failed = function() {
        if (btn) {
          var old = btn.innerHTML;
          btn.innerHTML = '复制失败';
          setTimeout(function() { btn.innerHTML = old; }, 1400);
        }
        SlPop.toast('复制失败，请手动选择内容', 'warn');
      };
      copyText(text, done, failed);
    },
    loadContact: function() {
      var self = this;
      try {
        fetch(this.url('slywrite-config.json') + '?v=' + Ver.v, { cache: 'no-cache' })
          .then(function(r) { return r.ok ? r.json() : null; })
          .then(function(json) {
            if (!json) return;
            var items = json.sl_contact || json.contact || null;
            if (items && items.length) { self.contact = items; self.renderContact(null); }
          })
          .catch(function() {});
      } catch (e) {}
    },
    closeAll: function() {
      var open = $qa('#sl-topbar .sl-menu[data-open="true"]');
      for (var i = 0; i < open.length; i++) {
        open[i].setAttribute('data-open', 'false');
        var b = open[i].querySelector('.sl-menu-btn');
        if (b) b.setAttribute('aria-expanded', 'false');
      }
    },
    refreshPanels: function() {
      if (!this.el) return;
      // 重建面板内容，使 aria-pressed 选中态与当前偏好一致
      var menus = $qa('#sl-topbar .sl-nav .sl-menu', this.el);
      for (var i = 0; i < menus.length; i++) {
        var labelEl = menus[i].querySelector('.sl-menu-btn span:last-child');
        var panel = menus[i].querySelector('.sl-panel');
        if (!labelEl || !panel) continue;
        var label = labelEl.innerHTML;
        // 只重建带构建函数的那两块（主题 / 联系），其余面板的内容由 build() 一次生成，
        // 之前这里对所有面板无条件清空，导致用户动过一次主题面板后，「导航」「馆藏」
        // 被清空且无人重建——再点展开只剩一条空白，必须刷新页面才恢复。
        if (label === '主题') {
          panel.innerHTML = '';
          this.buildThemePanel(panel);
        } else if (label === '联系') {
          panel.innerHTML = '';
          this.buildContactPanel(panel);
        }
      }
    },
    bind: function() {
      document.addEventListener('click', function() { TopBar.closeAll(); });
      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' || e.keyCode === 27) {
          TopBar.closeAll();
          if (TopBar.el) TopBar.el.setAttribute('data-menu', 'closed');
        }
      });
    }
  };

  /* ========== RESPONSIVE TABLES (移动端表格自适应包裹) ========== */
  var ResponsiveTable = {
    init: function() {
      var tables = document.querySelectorAll('.content-main table, .left-align table, .kh-content table, .section-content table, table.sl-table');
      for (var i = 0; i < tables.length; i++) {
        var table = tables[i];
        var parent = table.parentElement;
        if (parent && !parent.classList.contains('sl-table-wrapper') &&
            !parent.classList.contains('table-container') &&
            !parent.classList.contains('table-responsive')) {
          var wrapper = E('div');
          wrapper.className = 'sl-table-wrapper';
          parent.insertBefore(wrapper, table);
          wrapper.appendChild(table);
        }
      }
    }
  };

  /* ========== 20. HISTORY VIEWER（文章历史改动记录与红绿 Diff） ========== */
  var HistoryViewer = {
    repoOwner: 'Irikana',
    repoName: 'Irikana.github.io',
    cacheKey: 'sl_hist_v1_',
    activeModal: null,
    commits: [],
    snapshots: {},
    mode: 'text',
    repoPath: function() {
      var p = decodeURIComponent(location.pathname || '');
      var m = p.match(/(?:^|\/)((?:library|knowledge-hall|en|updateLog)\/.+\.html?)$/i);
      if (m) return m[1];
      var segs = p.replace(/^\/+/, '').split('/');
      return segs[segs.length - 1] || 'index.html';
    },
    formatDate: function(iso) {
      if (!iso) return '';
      var d = new Date(iso);
      if (isNaN(d.getTime())) return String(iso);
      var p = function(n) { return n < 10 ? '0' + n : String(n); };
      return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + p(d.getHours()) + ':' + p(d.getMinutes());
    },
    extractBodyLines: function(html) {
      try {
        var doc = new DOMParser().parseFromString(html || '', 'text/html');
        var root = doc.querySelector('.left-align') || doc.querySelector('.kh-content') || doc.querySelector('.content-main') || doc.querySelector('main') || doc.body;
        if (!root) return [];
        var clone = root.cloneNode(true);
        var rm = clone.querySelectorAll('.article-meta, .kh-entry-meta, .article-footer-meta, .reader-actions, .auto-toc, .sl-heading-num, script, style');
        for (var i = 0; i < rm.length; i++) {
          if (rm[i].parentNode) rm[i].parentNode.removeChild(rm[i]);
        }
        var blocks = clone.querySelectorAll('h1, h2, h3, h4, h5, h6, p, li, blockquote, pre, tr, .function-box-blue, .quote-box-grey, .notice-box-red, .callout');
        var out = [];
        var seen = [];
        for (var j = 0; j < blocks.length; j++) {
          var el = blocks[j];
          if (el.querySelector && el.querySelector('p, li, h1, h2, h3, h4, h5, h6')) continue;
          var txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
          if (txt && (!seen.length || seen[seen.length - 1] !== txt)) {
            out.push(txt);
            seen.push(txt);
          }
        }
        if (out.length) return out;
        return (clone.textContent || '').split(/\r?\n/).map(function(s) { return s.trim(); }).filter(Boolean);
      } catch (e) {
        return String(html || '').split(/\r?\n/).map(function(s) { return s.trim(); }).filter(Boolean);
      }
    },
    extractRawLines: function(html) {
      return String(html || '').replace(/\r\n/g, '\n').split('\n');
    },
    diffLines: function(oldLines, newLines) {
      var a = oldLines || [];
      var b = newLines || [];
      var n = a.length, m = b.length;
      if (n * m > 220000) {
        var p = 0;
        while (p < n && p < m && a[p] === b[p]) p++;
        var s = 0;
        while (s < (n - p) && s < (m - p) && a[n - 1 - s] === b[m - 1 - s]) s++;
        var resBig = [];
        for (var i0 = Math.max(0, p - 2); i0 < p; i0++) resBig.push({ type: 'ctx', text: a[i0] });
        for (var i1 = p; i1 < n - s; i1++) resBig.push({ type: 'del', text: a[i1] });
        for (var i2 = p; i2 < m - s; i2++) resBig.push({ type: 'add', text: b[i2] });
        for (var i3 = n - s; i3 < Math.min(n, n - s + 2); i3++) resBig.push({ type: 'ctx', text: a[i3] });
        return resBig;
      }
      var dp = new Array(n + 1);
      for (var i = 0; i <= n; i++) {
        dp[i] = new Array(m + 1);
        for (var j = 0; j <= m; j++) dp[i][j] = 0;
      }
      for (var i = n - 1; i >= 0; i--) {
        for (var j = m - 1; j >= 0; j--) {
          if (a[i] === b[j]) dp[i][j] = dp[i + 1][j + 1] + 1;
          else dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
        }
      }
      var ops = [];
      var x = 0, y = 0;
      while (x < n && y < m) {
        if (a[x] === b[y]) {
          ops.push({ type: 'ctx', text: a[x] });
          x++; y++;
        } else if (dp[x + 1][y] >= dp[x][y + 1]) {
          ops.push({ type: 'del', text: a[x] });
          x++;
        } else {
          ops.push({ type: 'add', text: b[y] });
          y++;
        }
      }
      while (x < n) { ops.push({ type: 'del', text: a[x++] }); }
      while (y < m) { ops.push({ type: 'add', text: b[y++] }); }
      return ops;
    },
    encodeRepoPath: function(p) {
      return String(p || '').split('/').map(encodeURIComponent).join('/');
    },
    fetchStaticCache: function(relPath) {
      var url = ROOT + 'history-cache/' + relPath + '.json';
      return fetch(url, { cache: 'no-cache' }).then(function(r) {
        if (!r.ok) throw new Error('no static cache');
        return r.json();
      });
    },
    fetchGithubCommits: function(relPath) {
      var self = this;
      var sKey = self.cacheKey + 'commits_' + relPath;
      try {
        var cached = sessionStorage.getItem(sKey);
        if (cached) return Promise.resolve(JSON.parse(cached));
      } catch (e) {}
      var api = 'https://api.github.com/repos/' + self.repoOwner + '/' + self.repoName + '/commits?path=' + encodeURIComponent(relPath) + '&per_page=15';
      return fetch(api, { headers: { Accept: 'application/vnd.github+json' } }).then(function(r) {
        if (!r.ok) {
          var err = new Error('GitHub API HTTP ' + r.status);
          err.status = r.status;
          throw err;
        }
        return r.json();
      }).then(function(list) {
        var mapped = (list || []).map(function(c) {
          return {
            sha: c.sha,
            date: c.commit && c.commit.committer ? c.commit.committer.date : (c.commit && c.commit.author ? c.commit.author.date : ''),
            message: c.commit ? String(c.commit.message || '').split('\n')[0] : ''
          };
        });
        try { sessionStorage.setItem(sKey, JSON.stringify(mapped)); } catch (e) {}
        return mapped;
      });
    },
    fetchGithubFileAtSha: function(relPath, sha) {
      var self = this;
      if (self.snapshots[sha] !== undefined) return Promise.resolve(self.snapshots[sha]);
      var sKey = self.cacheKey + 'snap_' + sha + '_' + relPath;
      try {
        var cached = sessionStorage.getItem(sKey);
        if (cached !== null) {
          self.snapshots[sha] = cached;
          return Promise.resolve(cached);
        }
      } catch (e) {}
      var url = 'https://api.github.com/repos/' + self.repoOwner + '/' + self.repoName + '/contents/' + self.encodeRepoPath(relPath) + '?ref=' + encodeURIComponent(sha);
      return fetch(url, { headers: { Accept: 'application/vnd.github.raw+json' } }).then(function(r) {
        if (!r.ok) {
          var err = new Error('GitHub Snapshot HTTP ' + r.status);
          err.status = r.status;
          throw err;
        }
        return r.text();
      }).then(function(txt) {
        self.snapshots[sha] = txt;
        try { sessionStorage.setItem(sKey, txt); } catch (e) {}
        return txt;
      });
    },
    ensureLastModifiedInMeta: function(latestIso) {
      if (!latestIso) return;
      var meta = $q('.article-meta') || $q('.kh-entry-meta');
      if (!meta || $q('[data-last-modified]', meta)) return;
      var items = $qa('.article-meta-item, .kh-entry-meta-item', meta);
      for (var i = 0; i < items.length; i++) {
        var lbl = $q('.article-meta-label, .kh-entry-meta-label', items[i]);
        if (lbl && /最后改动|Last\s*Modified/i.test(lbl.textContent || '')) return;
      }
      var isKh = meta.classList.contains('kh-entry-meta');
      var isEn = location.pathname.indexOf('/en/') > -1;
      var item = E('div');
      item.className = isKh ? 'kh-entry-meta-item' : 'article-meta-item';
      item.innerHTML =
        '<span class="' + (isKh ? 'kh-entry-meta-label' : 'article-meta-label') + '">' + (isEn ? 'Last Modified: ' : '最后改动：') + '</span>' +
        '<span class="' + (isKh ? 'kh-entry-meta-value' : 'article-meta-value') + '" data-last-modified="dynamic">' + this.formatDate(latestIso) + '</span>';
      meta.appendChild(item);
    },
    hydrateMeta: function() {
      var self = this;
      var meta = $q('.article-meta') || $q('.kh-entry-meta');
      if (!meta || $q('[data-last-modified]', meta)) return;
      var items = $qa('.article-meta-item, .kh-entry-meta-item', meta);
      for (var i = 0; i < items.length; i++) {
        var lbl = $q('.article-meta-label, .kh-entry-meta-label', items[i]);
        if (lbl && /最后改动|Last\s*Modified/i.test(lbl.textContent || '')) return;
      }
      var relPath = self.repoPath();
      fetch(ROOT + 'history-cache/meta.json', { cache: 'no-cache' })
        .then(function(r) { return r.ok ? r.json() : null; })
        .then(function(idx) {
          if (idx && idx[relPath]) self.ensureLastModifiedInMeta(idx[relPath]);
        })
        .catch(function() {});
    },
    open: function() {
      var self = this;
      if (self.activeModal && self.activeModal.parentNode) {
        self.activeModal.parentNode.removeChild(self.activeModal);
      }
      var isEn = location.pathname.indexOf('/en/') > -1 || (document.documentElement && document.documentElement.lang === 'en');
      var mask = E('div');
      mask.className = 'sl-history-mask';
      mask.innerHTML =
        '<div class="sl-history-modal" role="dialog" aria-modal="true">' +
          '<div class="sl-history-head">' +
            '<span class="sl-history-title">' + (isEn ? 'Article Revision History' : '文章历史改动记录') + '</span>' +
            '<button type="button" class="sl-history-close" aria-label="关闭">&times;</button>' +
          '</div>' +
          '<div class="sl-history-controls" id="sl-hist-ctrls" style="display:none">' +
            '<label>' + (isEn ? 'New: ' : '新版：') + '<select class="sl-history-select" id="sl-hist-new"></select></label>' +
            '<label>' + (isEn ? 'Base: ' : '旧版：') + '<select class="sl-history-select" id="sl-hist-old"></select></label>' +
            '<button type="button" class="sl-history-mode-btn active" data-mode="text">' + (isEn ? 'Body Text' : '正文对比') + '</button>' +
            '<button type="button" class="sl-history-mode-btn" data-mode="raw">' + (isEn ? 'HTML Source' : '源码对比') + '</button>' +
          '</div>' +
          '<div class="sl-history-body" id="sl-hist-body"><div class="sl-history-status">' + (isEn ? 'Loading revision history...' : '正在获取历史改动记录...') + '</div></div>' +
        '</div>';
      document.body.appendChild(mask);
      self.activeModal = mask;
      var close = function() {
        if (mask.parentNode) mask.parentNode.removeChild(mask);
        if (self.activeModal === mask) self.activeModal = null;
      };
      mask.querySelector('.sl-history-close').onclick = close;
      mask.onclick = function(ev) { if (ev.target === mask) close(); };

      var relPath = self.repoPath();
      self.snapshots = {};
      self.commits = [];

      var onLoaded = function(commits, fromStatic) {
        self.commits = commits || [];
        if (!self.commits.length) {
          $('sl-hist-body').innerHTML = '<div class="sl-history-status">' + (isEn ? 'No commit history found for this path.' : '未找到该文件路径的历史提交记录（可能是新建或刚迁移文件名）。') + '</div>';
          return;
        }
        self.ensureLastModifiedInMeta(self.commits[0].date);
        var ctrls = $('sl-hist-ctrls');
        var newSel = $('sl-hist-new');
        var oldSel = $('sl-hist-old');
        ctrls.style.display = 'flex';
        newSel.innerHTML = '';
        oldSel.innerHTML = '';
        for (var i = 0; i < self.commits.length; i++) {
          var c = self.commits[i];
          var lbl = self.formatDate(c.date) + ' · ' + (c.message || c.sha.slice(0, 7));
          var o1 = E('option'); o1.value = String(i); o1.textContent = lbl;
          var o2 = E('option'); o2.value = String(i); o2.textContent = lbl;
          newSel.appendChild(o1);
          oldSel.appendChild(o2);
        }
        var oInit = E('option');
        oInit.value = 'EMPTY';
        oInit.textContent = isEn ? '(Before initial commit)' : '（初始创建前）';
        oldSel.appendChild(oInit);

        newSel.value = '0';
        oldSel.value = self.commits.length > 1 ? '1' : 'EMPTY';

        var renderDiff = function() {
          var ni = parseInt(newSel.value, 10);
          var oi = oldSel.value === 'EMPTY' ? -1 : parseInt(oldSel.value, 10);
          var cNew = self.commits[ni];
          var cOld = oi >= 0 ? self.commits[oi] : null;
          var bodyEl = $('sl-hist-body');
          bodyEl.innerHTML = '<div class="sl-history-status">' + (isEn ? 'Comparing snapshots...' : '正在比对版本内容...') + '</div>';

          var pNew = fromStatic ? Promise.resolve(cNew.html || '') : self.fetchGithubFileAtSha(relPath, cNew.sha);
          var pOld = cOld ? (fromStatic ? Promise.resolve(cOld.html || '') : self.fetchGithubFileAtSha(relPath, cOld.sha)) : Promise.resolve('');

          Promise.all([pOld, pNew]).then(function(pair) {
            var oldLines = self.mode === 'raw' ? self.extractRawLines(pair[0]) : (cOld ? self.extractBodyLines(pair[0]) : []);
            var newLines = self.mode === 'raw' ? self.extractRawLines(pair[1]) : self.extractBodyLines(pair[1]);
            var ops = self.diffLines(oldLines, newLines);
            var adds = 0, dels = 0;
            for (var k = 0; k < ops.length; k++) {
              if (ops[k].type === 'add') adds++;
              else if (ops[k].type === 'del') dels++;
            }
            var html = '<div class="sl-history-summary">' +
              '<span>' + (isEn ? 'Commit: ' : '提交说明：') + (cNew.message || cNew.sha.slice(0, 7)) + '</span>' +
              '<span class="sl-diff-stat-add">+' + adds + (isEn ? ' added' : ' 新增') + '</span>' +
              '<span class="sl-diff-stat-del">-' + dels + (isEn ? ' removed' : ' 减少') + '</span>' +
              '</div>';
            if (!adds && !dels) {
              html += '<div class="sl-history-status">' + (isEn ? 'No changes in this view (try HTML Source mode if metadata changed).' : '当前视图下无文本增删（若仅调整了排版标签或元数据，可切换「源码对比」查看）。') + '</div>';
            } else {
              html += '<div class="sl-diff-list">';
              for (var q = 0; q < ops.length; q++) {
                var op = ops[q];
                if (op.type === 'ctx') {
                  var prevChanged = q > 0 && ops[q - 1].type !== 'ctx';
                  var nextChanged = q + 1 < ops.length && ops[q + 1].type !== 'ctx';
                  if (!prevChanged && !nextChanged) continue;
                }
                var cls = op.type === 'add' ? 'sl-diff-add' : (op.type === 'del' ? 'sl-diff-del' : 'sl-diff-ctx');
                var sign = op.type === 'add' ? '+' : (op.type === 'del' ? '-' : ' ');
                var esc = String(op.text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
                html += '<div class="sl-diff-line ' + cls + '"><span class="sl-diff-sign">' + sign + '</span><span>' + esc + '</span></div>';
              }
              html += '</div>';
            }
            bodyEl.innerHTML = html;
          }).catch(function(err) {
            bodyEl.innerHTML = '<div class="sl-history-status">' + (isEn ? 'Failed to load snapshot: ' : '加载历史快照失败：') + (err && err.message ? err.message : err) + '</div>';
          });
        };

        newSel.onchange = renderDiff;
        oldSel.onchange = renderDiff;
        var mBtns = ctrls.querySelectorAll('.sl-history-mode-btn');
        for (var b = 0; b < mBtns.length; b++) {
          mBtns[b].onclick = function() {
            for (var x = 0; x < mBtns.length; x++) mBtns[x].classList.remove('active');
            this.classList.add('active');
            self.mode = this.getAttribute('data-mode') || 'text';
            renderDiff();
          };
        }
        renderDiff();
      };

      self.fetchStaticCache(relPath).then(function(data) {
        onLoaded(data && data.commits ? data.commits : [], true);
      }).catch(function() {
        self.fetchGithubCommits(relPath).then(function(commits) {
          onLoaded(commits, false);
        }).catch(function(err) {
          var status = err && err.status;
          var msg = isEn
            ? 'Unable to fetch commit history.'
            : '无法获取历史改动。';
          if (status === 403) {
            msg = isEn
              ? 'GitHub API rate limit reached (60 req/hr for anonymous visitors). Please try again later.'
              : '已达到 GitHub 匿名访问限流（每小时 60 次），请稍后再试。';
          } else if (status === 404) {
            msg = isEn
              ? 'History unavailable (repository may be private or path has no commits yet).'
              : '暂无法从 GitHub API 读取历史（仓库可能已转为私密或尚未生成静态历史缓存）。';
          }
          $('sl-hist-body').innerHTML = '<div class="sl-history-status">' + msg + '</div>';
        });
      });
    }
  };

  /* ========== START ========== */
  var _started = false;
  function start() {
    if (_started) return;
    _started = true;
    try { ResponsiveTable.init(); } catch(e) { console.warn('[SL] ResponsiveTable error:', e.message); }
    try { SitePref.init(); } catch(e) { console.warn('[SL] SitePref error:', e.message); }
    try { TopBar.init(); } catch(e) { console.warn('[SL] TopBar error:', e.message); }
    try { Search.init(); } catch(e) { console.warn('[SL] Search error:', e.message); }
    try { TOC.init(); } catch(e) { console.warn('[SL] TOC error:', e.message); }
    try { RMeta.init(); } catch(e) { console.warn('[SL] Meta error:', e.message); }
    try { Theme.init(); } catch(e) { console.warn('[SL] Theme error:', e.message); }
    try { BM.init(); } catch(e) { console.warn('[SL] Bookmark error:', e.message); }
    try { RTools.init(); } catch(e) { console.warn('[SL] Tools error:', e.message); }
    try { I18N.init(); } catch(e) { console.warn('[SL] I18N error:', e.message); }
    try { Ver.init(); } catch(e) { console.warn('[SL] Version error:', e.message); }
    try { QNDrag.init(); } catch(e) { console.warn('[SL] QNDrag error:', e.message); }
    try { StyleEnforcer.init(); } catch(e) { console.warn('[SL] StyleEnforcer error:', e.message); }
    try { FloatFix.init(); } catch(e) { console.warn('[SL] FloatFix error:', e.message); }
    try { MobileNavToggle.init(); } catch(e) { console.warn('[SL] MobileNavToggle error:', e.message); }
    try { SlPop.init(); } catch(e) { console.warn('[SL] SlPop error:', e.message); }
    try { ReaderActions.init(); } catch(e) { console.warn('[SL] ReaderActions error:', e.message); }
    try { NavTrail.init(); NavTrail.render(); } catch(e) { console.warn('[SL] NavTrail error:', e.message); }
    try { KhSide.init(); } catch(e) { console.warn('[SL] KhSide error:', e.message); }
      /* 对外暴露：页面脚本可用 SLPop.toast / SLPop.card / SLNav */
      try { window.SLPop = SlPop; window.SLNav = NavTrail; window.SLKhSide = KhSide; } catch(e) {}
      try { HistoryViewer.hydrateMeta(); } catch(e) {}
    try { NewsSorter.init(); } catch(e) { console.warn('[SL] NewsSorter error:', e.message); }
    try { ReadingProgress.init(); } catch(e) { console.warn('[SL] ReadingProgress error:', e.message); }
    try { SearchHighlight.init(); } catch(e) { console.warn('[SL] SearchHighlight error:', e.message); }
    try { TocFloat.init(); } catch(e) { console.warn('[SL] TocFloat error:', e.message); }
    console.log('%c✨ \u7267\u7f8a\u4eba\u56fe\u4e66\u9986\u52a8\u6001\u529f\u80fd v1.2 \u5df2\u52a0\u8f7d', 'color:#27ae60;font-weight:bold;font-size:14px');
  }

  function deferredStart() {
    if (_started) return;
    requestAnimationFrame(function() {
      if (_started) return;
      _started = false;
      start();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else if (document.readyState === 'interactive') deferredStart();
  else start();

})();
