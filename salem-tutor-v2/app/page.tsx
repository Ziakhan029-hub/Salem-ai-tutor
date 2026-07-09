import Script from "next/script";
import { STAGE_YEARS, SEMESTERS, EXAM_TRACKS } from "@/lib/taxonomy";

export default function Home() {
  return (
    <>
      <div className="shell">
        <header className="top">
          <div className="logo" aria-hidden="true">🏜️</div>
          <div>
            <h1>المُعلّم الذكي</h1>
            <p>معلّمك الخاص: يشرح، يحاورك، ويتكيّف مع مستواك</p>
          </div>
        </header>

        {/* ============ SETUP ============ */}
        <section id="screen-setup" className="screen active">
          <div className="card">
            <h2 style={{ fontSize: 22 }}>ماذا نتعلّم اليوم؟</h2>
            <p style={{ color: "var(--ink-soft)", fontSize: 14.5 }}>
              اختر مقررًا من الأكاديمية ليرافقك سالم درسًا بدرس، أو اكتب أي موضوع حر.
            </p>

            <label className="field" htmlFor="trackMode">المسار</label>
            <select id="trackMode" defaultValue="curriculum">
              <option value="curriculum">مقرر دراسي</option>
              <option value="exam">استعداد لاختبار</option>
            </select>

            <div id="curriculumFields">
              <label className="field" htmlFor="stageYear">المرحلة والصف</label>
              <select id="stageYear" defaultValue="أول ثانوي">
                {STAGE_YEARS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
              <label className="field" htmlFor="semester">الفصل الدراسي</label>
              <select id="semester" defaultValue="الفصل الأول">
                {SEMESTERS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
            <div id="examFields" hidden>
              <label className="field" htmlFor="examTrack">الاختبار</label>
              <select id="examTrack" defaultValue={EXAM_TRACKS[0].value}>
                {EXAM_TRACKS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>

            <label className="field">📚 مقررات أكاديمية موسى (يمكن اختيار أكثر من واحد)</label>
            <div className="course-grid" id="courseGrid"></div>

            <div id="trendingWrap" hidden>
              <label className="field">🔥 مواضيع رائجة</label>
              <div className="chips" id="trendingChips"></div>
            </div>

            <div className="divider"><span>أو موضوع حر</span></div>

            <label className="field" htmlFor="topic">الموضوع</label>
            <input type="text" id="topic" placeholder="مثال: التكامل وحساب المساحة تحت المنحنى" autoComplete="off" />
            <div className="chips" id="topicChips"></div>
            <div className="actions"><button className="btn" id="btnPlan">🗺️ ارسم خطتي</button></div>
            <div className="error-box" id="setupError"></div>
          </div>
        </section>

        {/* ============ PLAN ============ */}
        <section id="screen-plan" className="screen">
          <div className="card">
            <div id="planLoading" className="loading">
              <div className="camel" aria-hidden="true">🐪</div>
              <p id="planLoadingMsg">أرسم خريطة رحلتك التعليمية…</p>
            </div>
            <div id="planReady" style={{ display: "none" }}>
              <h2 style={{ fontSize: 22 }} id="planTitle"></h2>
              <div className="journey">
                <svg className="dunes" viewBox="0 0 800 74" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M0,74 C120,20 260,64 400,38 C540,12 660,60 800,30 L800,74 Z" fill="#E5E7EB" />
                  <path d="M0,74 C180,44 340,70 520,50 C640,38 720,66 800,52 L800,74 Z" fill="#D1D5DB" opacity=".8" />
                </svg>
                <div className="stops" id="stopsRow" role="list"></div>
              </div>
              <div className="plan-desc" id="planDesc"></div>
              <div className="actions">
                <button className="btn teal" id="btnStart">🚀 ابدأ مع معلّمك</button>
                <button className="btn secondary" id="btnReplan">تعديل الموضوع</button>
              </div>
            </div>
            <div className="error-box" id="planError"></div>
          </div>
        </section>

        {/* ============ TUTOR ============ */}
        <section id="screen-tutor" className="screen">
          <div className="hud">
            <div className="pill">🔥 سلسلة: <span className="num" id="hudStreak">0</span></div>
            <div className="pill">🎯 الدقة: <span className="num" id="hudAcc">—</span></div>
            <div className="pill">المستوى: <span className="suns" id="hudSuns" title="مستوى الصعوبة"></span></div>
            <div className="pill" id="hudStation">📍 —</div>
          </div>

          <div className="card tutor-card">
            <div className="tutor-head">
              <div className="avatar" aria-hidden="true">🐪</div>
              <div>
                <h3>معلّمك سالم</h3>
                <div className="status" id="tutorStatus">جاهز للشرح</div>
              </div>
            </div>
            <div className="chat-log" id="chatLog" aria-live="polite"></div>
            <div className="quick-row" id="quickRow"></div>

            <div className="draw-panel" id="drawPanel" hidden>
              <div className="draw-tools">
                <div className="pens" id="penColors"></div>
                <button className="dtool on" id="penTool" type="button" title="قلم">✏️</button>
                <button className="dtool" id="eraseTool" type="button" title="ممحاة">🩹</button>
                <input type="range" id="penSize" min={2} max={26} defaultValue={5} title="سماكة القلم" aria-label="سماكة القلم" />
                <button className="dtool" id="undoTool" type="button" title="تراجع">↶</button>
                <button className="dtool" id="clearTool" type="button" title="مسح الكل">🗑️</button>
              </div>
              <div className="draw-canvas-wrap"><canvas id="drawCanvas"></canvas></div>
              <div className="draw-actions">
                <button className="btn secondary" id="drawSend" type="button">📤 اعرض رسمتي للمعلّم</button>
                <span className="draw-hint">ارسم الشكل الهندسي أو خطوات الحل هنا، ثم اعرضه ليصحّحه لك سالم</span>
              </div>
            </div>

            <div className="input-row">
              <button className="draw-toggle" id="btnDraw" type="button" aria-label="لوح الرسم" title="لوح الرسم">🎨</button>
              <input type="text" id="chatInput" placeholder="اكتب إجابتك أو اسأل معلّمك أي سؤال…" autoComplete="off" />
              <button className="send-btn" id="btnSend" aria-label="إرسال">◀</button>
            </div>
          </div>
          <div className="error-box" id="tutorError"></div>

          <div className="journey" style={{ marginTop: 20 }}>
            <div className="stops" id="stopsRowMini" role="list"></div>
          </div>
        </section>

        <footer>مدعوم بواسطة Claude · تجربة تعليمية عربية أولاً</footer>
      </div>
      <div className="toast" id="toast"></div>
      <Script src="/tutor-app.js" strategy="afterInteractive" />
    </>
  );
}
