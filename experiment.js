/* ======================================== */
/* Phase 4-F: 最終修正版 (正確的 v7 插件語法) */
/* ======================================== */

// 1) 初始化 jsPsych：讓它輸出到 #jspsych-target（和你後面切換 DOM 一致）
const jsPsych = initJsPsych({
  display_element: 'jspsych-target',
  // on_finish: () => jsPsych.data.displayData('csv')
});

// 2) !!! 把你的 GAS URL 放這裡（必須是 /exec）
const GAS_URL = 'https://script.google.com/macros/s/AKfycbzk4muZXWc74OEq2Gvaa9ISugcBlV0NBT_dJqsJ9azqLEHydQLFN79m913VUj4Gr_-W/exec';

// 3) 實驗總物件
let experimentData = {
  participant_ID: null,
  stage1_interest: null,
  stage2_attitude: null,
  stage3_reading_times: null,
  stage4_strategy: null,
  stage5_keyword: null,
  stage6_JOL: null,
  stage7_control: null,
  stage8_comprehension: null,
  stage9_feedback: null
};

// 4) 量表刻度
const likert_scale_7 = [
  "1 (非常不同意)", "2", "3", "4 (普通)", "5", "6", "7 (非常同意)"
];

/* ======================================== */
/* Phase 3-B: 階段 3（閱讀儀表板）內容  */
/* ======================================== */

// (!! 提醒：將四篇真實文本填入 TEXTS 中 !!)
const TEXTS = {
  1: `
    <div>
      <h1>文本一：交換學生的生活點滴</h1>
      <p style="text-align: left; max-width: 800px; margin: auto; line-height: 1.8; font-size: 18px;">
        這裡是文本一的內容…（略）
      </p>
    </div>
  `,
  2: `
    <div>
      <h1>文本二：交換學生的挑戰</h1>
      <p style="text-align: left; max-width: 800px; margin: auto; line-height: 1.8; font-size: 18px;">
        這裡是文本二的內容…（略）
      </p>
    </div>
  `,
  3: `
    <div>
      <h1>文本三：申請交換學生的資格</h1>
      <p style="text-align: left; max-width: 800px; margin: auto; line-height: 1.8; font-size: 18px;">
        這裡是文本三的內容…（略）
      </p>
    </div>
  `,
  4: `
    <div>
      <h1>文本四：交換學生返國後的反思</h1>
      <p style="text-align: left; max-width: 800px; margin: auto; line-height: 1.8; font-size: 18px;">
        這裡是文本四的內容…（略）
      </p>
    </div>
  `
};

// 階段 3 的閱讀時間暫存
let reading_times = { text1: null, text2: null, text3: null, text4: null };

/* ======================================== */
/* Phase 3-A: 建立「前測時間軸」        */
/* ======================================== */

let pre_reading_timeline = [];

// 2) 進入全螢幕
const fullscreen_trial = {
  type: jsPsychFullscreen,
  fullscreen_mode: true, // ✅ v7 中應設為布林
  message: `
    <div style="text-align: left; max-width: 700px; margin: auto;">
      <p>您好，歡迎參與本研究！</p>
      <p>實驗即將開始，過程將會進入「全螢幕」模式以確保您能專注作答。</p>
      <p>（若您中途跳出全螢幕，實驗將可能無法繼續）</p>
    </div>`,
  button_label: '點此開始'
};
pre_reading_timeline.push(fullscreen_trial);

// 3) 受試者同意書
const irb_consent_trial = {
  type: jsPsychHtmlButtonResponse,
  stimulus: `
    <div style="text-align: left; max-width: 700px; margin: auto;">
      <h2>受試者同意書</h2>
      <p><b>(!! 請貼上完整 IRB 同意書內容 !!)</b></p>
      <p>本實驗目的為…</p>
      <p>您的作答將被匿名處理…</p>
      <p>若您同意參與本實驗，請點擊下方的「我同意」按鈕。</p>
    </div>
  `,
  choices: ['我同意，開始實驗']
};
pre_reading_timeline.push(irb_consent_trial);

// 4) 受試者 ID（避免在 on_finish 讀 DOM）
const participant_id_trial = {
  type: jsPsychHtmlKeyboardResponse,
  stimulus: `
    <p>請輸入您的「受試者編號」（例如 001, 10101...），</p>
    <p>然後按下 Enter 鍵：</p>
    <input type="text" id="participant-id-input" autofocus />
  `,
  choices: ['Enter'],
  response_ends_trial: true,
  on_load: function () {
    const input = document.getElementById('participant-id-input');
    input?.focus();
    input?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const pid = input.value.trim();
        experimentData.participant_ID = pid;
        jsPsych.data.addProperties({ participant_ID: pid });
      }
    });
  },
  on_finish: function () {
    if (!experimentData.participant_ID) {
      experimentData.participant_ID = '';
      jsPsych.data.addProperties({ participant_ID: '' });
    }
  }
};
pre_reading_timeline.push(participant_id_trial);

// 5) 階段 1：主題興趣
const stage1_interest_trial = {
  type: jsPsychSurveyLikert,
  preamble: '<h2>階段 1：主題興趣量表</h2><p>請評估您對「交換學生」這個主題的興趣程度。</p>',
  questions: [
    { prompt: "1. 我對「交換學生」這個主題感興趣。", name: "Interest_Q1", labels: likert_scale_7, required: true },
    { prompt: "2. 我平常會主動閱讀關於「交換學生」的文章。", name: "Interest_Q2", labels: likert_scale_7, required: true },
  ],
  button_label: '繼續',
  on_finish: (data) => { experimentData.stage1_interest = data.response; }
};
pre_reading_timeline.push(stage1_interest_trial);

// 6) 階段 2：閱讀態度
const stage2_attitude_trial = {
  type: jsPsychSurveyLikert,
  preamble: '<h2>階段 2：閱讀態度量表</h2><p>請評估您個人一般的閱讀態度。</p>',
  questions: [
    { prompt: "1. 我認為閱讀是一件重要的事情。", name: "Attitude_Q1", labels: likert_scale_7, required: true },
    { prompt: "2. 我喜歡花時間閱讀。", name: "Attitude_Q2", labels: likert_scale_7, required: true },
  ],
  button_label: '繼續',
  on_finish: (data) => { experimentData.stage2_attitude = data.response; }
};
pre_reading_timeline.push(stage2_attitude_trial);

// 7) 階段 3 指導語（⚠️ 只保留一份，並在結束時啟動儀表板）
const reading_instructions_trial = {
  type: jsPsychHtmlButtonResponse,
  stimulus: `
    <div style="text-align: left; max-width: 700px; margin: auto;">
      <p>接下來，我們將進入「階段 3：多文本閱讀任務」。</p>
      <p>您會看到一個儀表板，上面有<b>四篇</b>關於「交換學生」主題的文本。</p>
      <p>您的任務是<b>仔細閱讀所有四篇文本</b>，可自行決定閱讀順序。</p>
      <p>系統會記錄各文本的閱讀時間。全部閱讀完畢後，才能進入下一階段。</p>
    </div>
  `,
  choices: ['我了解了，前往閱讀任務'],
  on_finish: start_dashboard_phase
};
pre_reading_timeline.push(reading_instructions_trial);

// ▶️ 執行前測時間軸（進到指導語後會切到儀表板流程）
jsPsych.run(pre_reading_timeline);

/* ======================================== */
/* Phase 3-B & 3-C: 儀表板核心函數       */
/* ======================================== */

// 1) 啟動儀表板（於指導語 trial 結束時呼叫）
function start_dashboard_phase() {
  document.getElementById('jspsych-target').style.display = 'none';
  document.getElementById('dashboard').style.display = 'block';

  document.getElementById('btn-text1')?.addEventListener('click', () => runReadingTask(1));
  document.getElementById('btn-text2')?.addEventListener('click', () => runReadingTask(2));
  document.getElementById('btn-text3')?.addEventListener('click', () => runReadingTask(3));
  document.getElementById('btn-text4')?.addEventListener('click', () => runReadingTask(4));

  document.getElementById('finish-reading-button')?.addEventListener('click', () => {
    start_post_reading_phase();
  });
}

// 2) 執行單一閱讀任務（含計時）
function runReadingTask(textId) {
  document.getElementById('dashboard').style.display = 'none';
  document.getElementById('jspsych-target').style.display = 'block';

  const textTrial = {
    type: jsPsychHtmlButtonResponse,
    stimulus: TEXTS[textId] +
      '<p style="color: blue; font-size: 16px;">請仔細閱讀，閱讀完畢後請按下方「繼續」。</p>',
    choices: ['我已閱讀完畢，繼續'],
    on_finish: (data) => {
      const readingTime = data.rt; // ms
      reading_times['text' + textId] = readingTime;

      const btn = document.getElementById('btn-text' + textId);
      if (btn) {
        btn.disabled = true;
        btn.innerText = `[已完成] 閱讀文本${textId}`;
      }
      const check = document.getElementById('check-text' + textId);
      if (check) check.innerText = `✔️ (花費 ${Math.round(readingTime / 1000)} 秒)`;

      checkCompletion();

      document.getElementById('jspsych-target').style.display = 'none';
      document.getElementById('dashboard').style.display = 'block';
    }
  };

  jsPsych.run([textTrial]);
}

// 3) 檢查是否四篇皆完成
function checkCompletion() {
  if (reading_times.text1 !== null &&
      reading_times.text2 !== null &&
      reading_times.text3 !== null &&
      reading_times.text4 !== null) {
    experimentData.stage3_reading_times = reading_times;
    const finishBtn = document.getElementById('finish-reading-button');
    if (finishBtn) finishBtn.style.display = 'block';
  }
}

/* ======================================== */
/* Phase 3-D: 後測與上傳                   */
/* ======================================== */

function start_post_reading_phase() {
  document.getElementById('dashboard').style.display = 'none';
  document.getElementById('jspsych-target').style.display = 'block';

  const post_timeline = [];

  post_timeline.push({
    type: jsPsychHtmlButtonResponse,
    stimulus: `
      <div style="text-align:left; max-width:700px; margin:auto;">
        <h2>後測將開始</h2>
        <p>接下來有幾個簡短問題，完成後系統會上傳您的作答（匿名）。</p>
      </div>
    `,
    choices: ['開始']
  });

  const stage4_strategy_trial = {
    type: jsPsychSurveyLikert,
    preamble: '<h2>閱讀策略</h2><p>請評估您在剛才閱讀時使用的策略。</p>',
    questions: [
      { prompt: '我會先瀏覽整體結構再細讀內容。', name: 'Strategy_Q1', labels: likert_scale_7, required: true },
      { prompt: '我會做重點劃記或心中標記。',   name: 'Strategy_Q2', labels: likert_scale_7, required: true },
    ],
    button_label: '下一題',
    on_finish: (data) => { experimentData.stage4_strategy = data.response; }
  };
  post_timeline.push(stage4_strategy_trial);

  const stage5_keyword_trial = {
    type: jsPsychSurveyText,
    preamble: '<h2>關鍵字回憶</h2><p>請寫下剛才閱讀內容中你印象最深的 3 個關鍵字。</p>',
    questions: [
      { prompt: '關鍵字 1', name: 'KW1', required: true },
      { prompt: '關鍵字 2', name: 'KW2', required: true },
      { prompt: '關鍵字 3', name: 'KW3', required: true },
    ],
    button_label: '下一題',
    on_finish: (data) => { experimentData.stage5_keyword = data.response; }
  };
  post_timeline.push(stage5_keyword_trial);

  const stage6_JOL_trial = {
    type: jsPsychSurveyLikert,
    preamble: '<h2>理解信心（JOL）</h2><p>請評估你對剛才文本內容的理解信心。</p>',
    questions: [
      { prompt: '我覺得自己理解了文本的主要觀點。', name: 'JOL_Q1', labels: likert_scale_7, required: true }
    ],
    button_label: '下一題',
    on_finish: (data) => { experimentData.stage6_JOL = data.response; }
  };
  post_timeline.push(stage6_JOL_trial);

/* ======================================== */
  /* 步驟 7：控制準確性作業 (新加入)        */
  /* ======================================== */
  const stage7_control_trial = {
    type: jsPsychHtmlButtonResponse,
    stimulus: `
      <div style="text-align: left; max-width: 700px; margin: auto;">
        <h2>學習決策</h2>
        <p>依據您前一階段的自我評估，請做出一個最能提升您理解的「後續學習決策」：</p>
      </div>
    `,
    choices: ['選擇「重讀」', '選擇「寫摘要」', '選擇「記筆記」'],
    on_finish: (data) => {
      // data.response 會是 0, 1, 或 2。我們將其轉換為文字。
      const choices = ['Reread', 'Summarize', 'Take Notes'];
      experimentData.stage7_control = choices[data.response];
    }
  };
  post_timeline.push(stage7_control_trial);
  
  /* ======================================== */
  /* 步驟 8：閱讀理解測驗 (新加入)          */
  /* ======================================== */
  const stage8_comprehension_trial = {
    type: jsPsychSurveyMultiChoice,
    preamble: '<h2>閱讀理解測驗</h2><p>請根據您剛才閱讀的四篇文本，回答以下問題。</p><p><b>(作答時不可回翻原文)</b></p>',
    questions: [
      // (!! 提醒：請在此處放入您所有的 27 題測驗題 !!)
      {
        prompt: "1. 根據文本一，交換學生的主要挑戰是什麼？", 
        name: "Comp_Q1", 
        options: ["A) 經濟壓力", "B) 文化衝擊", "C) 課業繁重", "D) 語言不通"], 
        required: true
      },
      {
        prompt: "2. 文本三提到的申請資格「不」包含下列何者？", 
        name: "Comp_Q2", 
        options: ["A) 語言檢定", "B) 在校成績", "C) 財力證明", "D) 推薦信"], 
        required: true
      },
      // ... 在此處加入更多題目 ...
      {
        prompt: "27. 綜合四篇文本，作者們對於「交換學生」的共同看法是什麼？", 
        name: "Comp_Q27", 
        options: ["A) ...", "B) ...", "C) ...", "D) ..."], 
        required: true
      }
    ],
    button_label: '繼續',
    on_finish: (data) => { 
      experimentData.stage8_comprehension = data.response; 
    }
  };
  post_timeline.push(stage8_comprehension_trial);

  const stage9_feedback_trial = {
    type: jsPsychSurveyText,
    preamble: '<h2>回饋</h2><p>若有任何建議或回饋，請告訴我們（可留空）。</p>',
    questions: [{ prompt: '意見回饋', name: 'feedback', required: false }],
    button_label: '送出',
    on_finish: (data) => { experimentData.stage9_feedback = data.response; }
  };
  post_timeline.push(stage9_feedback_trial);

  post_timeline.push({
    type: jsPsychHtmlButtonResponse,
    stimulus: `
      <div style="text-align:left; max-width:700px; margin:auto;">
        <h2>資料上傳中…</h2>
        <p>請稍候數秒；上傳完成後會出現「完成」按鈕。</p>
      </div>
    `,
    choices: ['完成'],
    on_load: async () => {
      const payload = {
        timestamp: new Date().toISOString(),
        participant_ID: experimentData.participant_ID ?? '',
        stage1_interest: experimentData.stage1_interest,
        stage2_attitude: experimentData.stage2_attitude,
        stage3_reading_times: experimentData.stage3_reading_times,
        stage4_strategy: experimentData.stage4_strategy,
        stage5_keyword: experimentData.stage5_keyword,
        stage6_JOL: experimentData.stage6_JOL,
        stage7_control: experimentData.stage7_control,
        stage8_comprehension: experimentData.stage8_comprehension,
        stage9_feedback: experimentData.stage9_feedback,
        jspsych_trials: jsPsych.data.get().values()
      };

      try {
        await uploadToGAS(payload);
        console.log('上傳成功');
      } catch (err) {
        console.error('上傳失敗：', err);
      }
    },
    on_finish: () => {
      jsPsych.endExperiment(`
        <div style="text-align:left; max-width:700px; margin:auto;">
          <h2>感謝您的參與！</h2>
          <p>已完成所有題目，您可以關閉此頁面。</p>
        </div>
      `);
    }
  });

  jsPsych.run(post_timeline);
}

// === 將資料送往 Google Apps Script 的小工具（關鍵：避免 CORS） ===
async function uploadToGAS(jsonPayload) {
  // 用 x-www-form-urlencoded + no-cors，避免 preflight，被擋也能到達 GAS
  const body = 'data=' + encodeURIComponent(JSON.stringify(jsonPayload));
  await fetch(GAS_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body
  });
  // no-cors 無法檢查 resp.ok；但 GAS 端會收到並寫表
}