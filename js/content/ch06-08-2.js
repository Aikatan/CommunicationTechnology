/* Chapter 6-8 (2) - Pulse Modulation and Multiplexing
   The second of two short chapters that take the place of Chapters 6, 7 and 8 while App.SHORT_6_8 (core.js) is true, since 2026-12-31.
   The three long chapters (ch06.js, ch07.js, ch08.js) stay unchanged. Rule of the merge: the descriptions stay, topics with hard calculations go.
   Taught calculations: rest value and constant of PAM, PWM and PPM, duty cycle and average of PWM, bandwidth and number of FDM channels,
   bit rate and frame time of TDM, slots of an E1 line, reading a bit with a code of four chips.
   Nothing that was cut is asked in the review, the homework or the examples to read at home.
   Colours in the first three parts: orange = height, blue = time and width, purple = position, green = result.
   Colours in the figures of the other parts: the users A, B, C, D are blue, orange, purple and dark; green = a filter or a result.
   One letter, one meaning: m = message or sample, A = height of a pulse, tau = its width, D = duty cycle, N = number of signals,
   n = bits of one signal in a frame, b = framing bits, F = frames per second, R_b = bit rate of one signal, R_T = bit rate of the line, w = a code.
   A step that uses a ready-made formula shows it in the step: rule(tex). */
(function () {
  const { T, L, N, M, TB, W, G, F, PB, FL, KEY, DEF, DRAW, PARTS, SP, QUICK } = App.B;
  const P1 = "Pulse modulation",
    P2 = "Pulse width modulation",
    P3 = "PPM, and choosing a modulation",
    P4 = "Sharing a channel, and FDM",
    P5 = "TDM, E1 and T1 lines",
    P6 = "WDM, CDMA and OFDM",
    P7 = "Chapter review",
    P8 = "Examples to review at home";
  const PI = Math.PI, TAU = 2 * PI, cos = Math.cos, sin = Math.sin, exp = Math.exp, abs = Math.abs, floor = Math.floor, { sinc } = App.dsp;

  /* ---- slides: text on the left, figure on the right ---- */
  const FW = 434, COLW = [652, FW];
  const two = (kind, part, title, left, fig, o) => Object.assign({ kind, part, title, colw: COLW, cols: [[].concat(left), [].concat(fig)] }, o);
  const concept = (part, title, left, fig, o) => two("concept", part, title, left, fig, o);
  // show: [[k, n]] = the figure k (from 0) appears with the step n, because it shows a result
  const example = (part, title, given, find, rows, fig, { show = [], ...o } = {}) => two("example", part, title, FL(rows, Object.assign({ labelw: 128, gap: 18 }, o)), [].concat(fig).map((b, k) => { const at = show.find((x) => x[0] === k); return at ? F(at[1], b) : b; }), { top: [PB(given, find)] });
  const practice = (part, title, problem, rows, fig, o) => two("practice", part, title, FL(rows, Object.assign({ labelw: 128, guide: true, gap: 18 }, o)), fig, { top: [PB(problem)] });
  // a word problem with visible steps, in class or for reading at home: a figure to draw is shown finished
  const solved = (part, title, problem, rows, fig, o) => two("example", part, title, FL(rows, Object.assign({ labelw: 128, gap: 18 }, o)), [].concat(fig).map((b) => (b.type === "draw" ? b.done : b)), { top: [PB(problem)] });
  // the last part: examples to read at home. They use only what the lecture part teaches. The kicker names the topic
  const home = (topic, hard, x) => Object.assign(x, { part: P8, kicker: "Review at home · " + topic.replace(/^The /, "the ") + (hard ? " · harder" : "") });
  // a practice in class: session n, problem i of m. The steps are the instructor's answer
  const inClass = (n, i, m, x) => Object.assign(x, { kicker: "Practice in class " + n + " · problem " + i + " of " + m });
  // homework: slide n, the first problem has the number start. At most 6 problems in a chapter, about 55 minutes
  const homework = (n, start, problems, answers) => ({ kind: "homework", part: P7, title: "Homework (" + n + ")",
    blocks: [L(problems, { ordered: true, start, style: { display: "flex", flexDirection: "column", gap: "14px" } })], answer: [L(answers, { ordered: true, start })] });
  // a rule that a step uses, in grey (never only a code)
  const rule = (tex) => M("\\text{Rule: }" + tex, { style: { color: "var(--dim)" } });
  const plot = (o) => W("fnplot", Object.assign({ w: FW, h: 320, xlabelAnchor: "bl", xaxis: "zero", pad: { l: 58, r: 88, t: 34, b: 42 } }, o));
  const range = (a, b, d) => Array.from({ length: Math.round((b - a) / d) + 1 }, (_, k) => a + k * d);

  // the slide before each part
  const ALL = [P1, P2, P3, P4, P5, P6, P7, P8];
  const divider = (part, body) => two("divider", part, part, PARTS(ALL, ALL.indexOf(part), { style: { gap: "13px" } }), body.type ? body : W("fnplot", Object.assign({ w: FW, h: 360, x: [0, 8], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", pad: { l: 14, r: 30, t: 24, b: 10 } }, body)),
    { kicker: "Part " + (ALL.indexOf(part) + 1) + " of " + ALL.length });

  /* ==================== slides with the figures of Chapter 7 ==================== */
  const from7 = (() => {
    // a small graph without numbers
    const mini = (h, o) => W("fnplot", Object.assign({ w: FW, h, x: [0, 8], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", xlabel: "$t$", xlabelAnchor: "bl", pad: { l: 10, r: 40, t: 18, b: 4 } }, o));
    const dashed = (f, o) => Object.assign({ f, cls: "sd pl-dash pl-thin", n: 1200 }, o);
    const noTicks = (a, b, d) => range(a, b, d).map((v) => [v, ""]);
    // a curve of rectangular pulses [start, end, height]; colour k
    const pulses = (list, k, o) => {
      const x = (o && o.x) || [0, 8 - 1e-6];
      return Object.assign({ f: (t) => { for (const [a, b, v] of list) if (t >= a && t < b) return v; return 0; }, x, cls: "s" + k, fill: "f" + k, n: 2600 }, o);
    };
    const stems = (f, t0, dt, n, cls, arrow) => { const x = Array.from({ length: n }, (_, i) => t0 + i * dt); return { x, y: x.map(f), cls: cls || "0", arrow }; };
    const dots = (f, t0, dt, n, cls) => Array.from({ length: n }, (_, i) => [t0 + i * dt, f(t0 + i * dt), cls || "f0 s0"]);
    // the message of the chapter: eight slots of the length 1, values between -1 and 1
    const msg = (t) => 0.75 * sin(TAU * t / 8 + 0.15) + 0.22 * sin(TAU * t / 3.1 + 0.5);
    const slots = range(0, 7, 1);
    const pamList = (w, A0, ka) => slots.map((i) => [i, i + w, A0 + (ka || 1) * msg(i)]);
    const pwmList = slots.map((i) => [i, i + 0.5 + 0.42 * msg(i), 1]);
    const ppmList = slots.map((i) => { const p = i + 0.5 + 0.42 * msg(i); return [p, p + 0.08, 1]; });
    const nz = (() => { const r = App.dsp.rng(11); return Array.from({ length: 4001 }, () => Math.max(-2.2, Math.min(2.2, App.dsp.gauss(r)))); })();
    const noise = (t, k) => nz[((Math.round(t * (k || 100)) % 4001) + 4001) % 4001];
    // the staircase of a delta modulator: f = message, d = step, dt = time of one sample, K = number of samples
    const stair = (f, d, dt, K, q0) => { let q = q0 || 0; const lv = [], bs = []; for (let k = 0; k < K; k++) { const b = f(k * dt) > q ? 1 : 0; q += b ? d : -d; lv.push(q); bs.push(b); } return { lv, bs, f: (t) => lv[Math.max(0, Math.min(K - 1, floor(t / dt + 1e-9)))] }; };
    const wave = (t) => 0.95 * sin(TAU * t / 6.4 - 0.4), dm = (d, dt) => stair(wave, d, dt, Math.round(8 / dt), -0.4);

    const lecture = [

      /* ---------------- 1. Pulse modulation ---------------- */
      divider(P1, { curves: [dashed(msg), pulses(pamList(0.4, 0), 2)] }),

      concept(P1, "What pulse modulation is", DEF([
        ["1", 0, "The message $m(t)$", "It is sampled $f_s$ times per second. $W$ is its highest frequency. If $f_s > 2W$, nothing is lost."],
        ["2", 1, "The carrier: a train of pulses", "It has one pulse in each <b>slot</b>. A slot lasts $T_s = 1/f_s$, the time between two samples."],
        ["3", 2, "The modulated signal", "Each sample changes one property of its pulse. Here it is the height."],
      ], { rowh: 134, gap: 14 }), [
        mini(143, { curves: [{ f: msg, cls: "s0" }], dots: dots(msg, 0, 1, 8) }),
        mini(143, { y: [-0.2, 1.5], xticks: noTicks(0, 7, 1), curves: [pulses(slots.map((i) => [i, i + 0.4, 1]), 1)], spans: [[3, 4, 1.18, 1, "$T_s$"]] }),
        mini(143, { curves: [pulses(pamList(0.4, 0), 2), dashed(msg)] }),
      ], { top: [T("In <b>pulse modulation</b>, the carrier is a train of pulses. It is not a sine.")],
        bottom: [T("<b>Analog</b> pulse modulation changes the pulse by any amount. <b>Digital</b> pulse modulation sends each sample as a group of bits.")] }),

      concept(P1, "Three reasons for pulses", DEF([
        ["1", 1, "The time between the pulses is free", "The pulses of other messages can use it. So one line carries many messages."],
        ["2", 2, "A switch loses almost no power", "A transistor is fully on or fully off. So pulses can control a large motor or a heater, and the transistor stays cool."],
        ["3", 3, "A pulse is easy to detect", "The receiver only decides if a pulse is there. Then it makes a new, clean pulse, and the noise is gone."],
      ], { rowh: 154, gap: 14 }), [
        mini(159, { y: [0, 1.5], curves: [2, 1, 4].map((k, j) => pulses(slots.map((i) => [i + j * 0.33, i + j * 0.33 + 0.22, [1.15 + 0.3 * msg(i), 0.8 + 0.25 * sin(i), 0.75 + 0.3 * cos(1.3 * i + 1)][j]]), k)) }),
        mini(159, { y: [0, 1.5], curves: [pulses(slots.map((i) => [i, i + 0.3 + 0.5 * i / 7, 1]), 2), { f: (t) => 0.3 + 0.5 * t / 7, x: [0, 7.9], cls: "s3" }], labels: [[0.15, 1.56, "voltage, and <span class='c3'>its average</span>", "tl", "c2"]] }),
        mini(159, { y: [-0.4, 1.7], xaxis: "bottom", curves: [{ f: (t) => 0.62 * (t % 1.3 < 0.6 ? 1 : 0) + 0.13 * noise(t), x: [0, 3.85], cls: "sd pl-thin", n: 420 }, pulses([[4.1, 4.7, 1], [5.4, 6, 1], [6.7, 7.3, 1]], 3, { x: [4, 7.9] })], labels: [[0.15, 1.75, "received", "tl", "dim"], [4.2, 1.75, "sent again", "tl", "c3"]] }),
      ]),

      { kind: "concept", part: P1, title: "Where pulse modulation is used",
        blocks: [TB(["Equipment", "Method", "What the pulses do"], [
          ["Motor drive, solar inverter", "Pulse width modulation (PWM)", "They switch the supply on and off. Their width sets the voltage."],
          ["LED lamp with a dimmer", "PWM", "Their width sets the average light. The eye does not see the pulses."],
          ["Transponder of an aircraft", "Pulse position modulation (PPM)", "Their position carries the identity and the height of the aircraft."],
          ["Telephone network, audio CD", "Pulse code modulation (PCM)", "They carry each sample of the sound as 8 or 16 bits."],
          ["10 Mb/s Ethernet cable", "A line code", "They carry the bits of computers, and the clock with them."],
        ], { full: true, widths: [320, 350, 450] }),
        T("A fifth method, pulse amplitude modulation (PAM), is inside almost every analog-to-digital converter: the sample-and-hold circuit at its input makes PAM.")] },

      concept(P1, "PAM, PWM and PPM of one message", DEF([
        ["m", 0, "The message and its samples", "One sample at the start of each slot"],
        ["A", 2, "Pulse amplitude modulation (PAM)", "The height follows the sample.<br>Fixed: the width and the position"],
        ["W", 1, "Pulse width modulation (PWM)", "The width follows the sample.<br>Fixed: the height and the start"],
        ["P", 4, "Pulse position modulation (PPM)", "The time of the pulse follows the sample.<br>Fixed: the height and the width"],
      ], { rowh: 118, gap: 12 }), [
        mini(122, { xticks: noTicks(0, 8, 1), grid: true, curves: [{ f: msg, cls: "s0" }], dots: dots(msg, 0, 1, 8) }),
        mini(122, { y: [0, 2.4], xticks: noTicks(0, 8, 1), grid: true, curves: [pulses(pamList(0.4, 1.2), 2), dashed((t) => 1.2 + msg(t))] }),
        mini(122, { y: [0, 1.4], xticks: noTicks(0, 8, 1), grid: true, curves: [pulses(pwmList, 1)] }),
        mini(122, { y: [0, 1.4], xticks: noTicks(0, 8, 1), grid: true, curves: [pulses(ppmList, 4)] }),
      ]),

      concept(P1, "One model for the three methods", [
        KEY("\\text{value} = \\text{rest value} + \\text{constant} \\times m"),
        DEF([
          ["$A$", 2, "PAM, the height: $A = A_0 + k_am$", "The constant $k_a$ is in volts per volt."],
          ["$\\tau$", 1, "PWM, the width: $\\tau = \\tau_0 + k_wm$", "The constant $k_w$ is in µs per volt."],
          ["$t_p$", 4, "PPM, the position: $t_p = t_0 + k_tm$", "$k_t$ in µs/V. $t_p$ counts from the start of the slot."],
          ["$m$", 0, "The sample, in volts", "$A_0$, $\\tau_0$ and $t_0$ are the rest values, for $m = 0$."]
        ], { gap: 14 }),
      ], [
        plot({ h: 350, x: [-6, 6.4], y: [0, 110], xaxis: "bottom", xticks: [[-4, "$-m_{\\max}$"], [0, "0"], [4, "$m_{\\max}$"]], yticks: [[50, "$t_0$"], [100, "$T_s$"]], xlabel: "$m$", ylabel: "position $t_p$ of a PPM pulse", pad: { l: 40, r: 54, t: 34, b: 42 }, curves: [{ f: (m) => 50 + 10 * Math.max(-4, Math.min(4, m)), cls: "s4", n: 1201 }], hlines: [[100, "sd pl-dash"]], rises: [[2.6, 50, 76, 4, ""]], spans: [[0, 2.6, 50, "0", ""]], dots: [[-4, 10, "f4 s4"], [4, 90, "f4 s4"]] }),
        T("The line ends at $\\pm m_{\\max}$, the largest message. A larger sample cannot move the pulse further: the modulator <b>saturates</b>."),
      ]),

      concept(P1, "Find the constant and the message", [
        T("Two test pulses with known messages are enough. Here a PPM pulse stands at 34 µs for 1 V, and at 76 µs for 4 V."),
        FL([
          ["Constant", T("3 V more move the pulse by 42 µs. So 1 V moves it by"), "\\text{constant} = \\dfrac{76 - 34}{4 - 1} = \\dfrac{42}{3} = 14\\ \\text{µs/V}"],
          ["Rest value", T("At 1 V, the pulse is one constant above its rest value:"), "\\text{rest value} = 34 - 14 \\times 1 = 20\\ \\text{µs}"],
          ["Message", T("A new pulse stands at 62 µs. Take away the rest value, and divide by the constant:"), "m = (62 - 20)/14 = 42/14 = 3\\ \\text{V}"],
        ], { labelw: 116, gap: 10, frag: false }),
        KEY("m = \\dfrac{\\text{value} - \\text{rest value}}{\\text{constant}}", { tone: "ans" }),
      ], [
        plot({ h: 380, x: [-1.2, 5.4], y: [0, 9.6], xaxis: "bottom", xticks: [[0, "0"], [1, "1"], [4, "4"]], yticks: [[2, "20"], [3.4, "34"], [7.6, "76"]], xlabel: "$m$ (V)", ylabel: "position (µs)", pad: { l: 52, r: 80, t: 34, b: 42 }, curves: [{ f: (m) => 2 + 1.4 * m, x: [-1.2, 5.1], n: 2, cls: "s0" }], dots: [[0, 2, "fb s0"], [1, 3.4, "f0 s0"], [4, 7.6, "f0 s0"]], spans: [[1, 4, 3.4, 1, ""]], rises: [[4, 3.4, 7.6, 2, ""]], labels: [[2.6, 3.2, "3 V", "t", "c1"], [4.1, 5.4, "42 µs", "l", "c2"]] }),
        T("If $|m|$ is larger than $m_{\\max}$, the modulator saturates, and the value is not reliable."),
      ]),

      concept(P1, "Pulse amplitude modulation", DEF([
        ["1", 2, "$A_0 = 0$: pulses of both signs", "A negative sample gives a negative pulse. The line must carry both signs."],
        ["2", 2, "$A_0 > k_am_{\\max}$: only positive pulses", "The rest height lifts all pulses above 0. The light in a fibre needs this, because light is never negative."],
        ["3", 0, "Noise adds to the height", "The height is the message, so the receiver cannot remove the noise. A noise voltage $v_n$ gives the error $v_n/k_a$."],
      ], { rowh: 143, gap: 14 }), [
        mini(148, { curves: [pulses(pamList(0.4, 0), 2), dashed(msg)], labels: [[5.1, 1.2, "$A = k_am$", "tl", "c2"]] }),
        mini(148, { y: [0, 2.7], curves: [pulses(pamList(0.4, 1.2), 2), dashed((t) => 1.2 + msg(t)), { f: () => 1.2, n: 2, cls: "sd pl-thin" }], labels: [[5.1, 2.75, "$A = A_0 + k_am$", "tl", "c2"]] }),
        mini(148, { y: [-0.3, 2.7], curves: [{ f: (t) => (t - floor(t) < 0.4 ? 1.2 + msg(floor(t)) : 0) + 0.13 * noise(t), x: [0, 7.99], cls: "s2 pl-thin", n: 800 }] }),
      ], { top: [T("A sample-and-hold circuit makes the pulses: it holds each sample for the time $\\tau$.")] }),

      inClass(1, 1, 2, (() => {
        const vals = [2, -1, 0, 3], ax = { x: [0, 400], xaxis: "bottom", grid: true, xlabel: "", pad: { l: 40, r: 20, t: 8, b: 6 } }, px = { x: [0, 400 - 1e-6] };
        const xt = noTicks(0, 400, 20), xl = range(0, 400, 20).map((v) => [v, v % 100 ? "" : String(v)]);
        const fig = (o, list, k, step, h) => DRAW(mini(h, Object.assign({}, ax, o)), mini(h, Object.assign({}, ax, o, { curves: [pulses(list, k, px)] })), { step });
        const w = (m) => 40 + 10 * m;
        return practice(P1, "Practice: draw PAM, PWM and PPM", "The samples of a message are 2 V, −1 V, 0 V and 3 V, one every 100 µs. Draw three signals: (a) PAM with the rest height 4 V, 1 V/V and pulses of 40 µs, (b) PWM with the rest width 40 µs and 10 µs/V, (c) PPM with the rest position 40 µs, 10 µs/V and pulses of 10 µs. Say what each one changes, and what it keeps.", [
          ["", T("$A = 4 + m$: $4 + 2 = 6$, $4 - 1 = 3$, 4 and 7 V.<br>The height changes. The width and the position stay.")],
          ["", T("$\\tau = 40 + 10m$: $40 + 20 = 60$, 30, 40 and 70 µs.<br>The width changes. The height and the start stay.")],
          ["", T("$t_p = 40 + 10m$: 60, 30, 40 and 70 µs. Only the time changes: a pulse starts where the PWM pulse ends.")],
        ], [
          fig({ y: [0, 8.6], xticks: xt, yticks: [[2, ""], [4, "4"], [6, ""], [8, "8"]] }, vals.map((m, i) => [100 * i, 100 * i + 40, 4 + m]), 2, 1, 98),
          fig({ y: [0, 1.35], xticks: xt }, vals.map((m, i) => [100 * i, 100 * i + w(m), 1]), 1, 2, 98),
          fig({ y: [0, 1.35], xticks: xl, pad: { l: 40, r: 20, t: 8, b: 40 } }, vals.map((m, i) => [100 * i + w(m), 100 * i + w(m) + 10, 1]), 4, 3, 132),
        ], { labelw: 0, letters: true, rowh: 98, gap: 8 });
      })()),

      /* ---------------- 2. Pulse width modulation ---------------- */
      divider(P2, { y: [-0.1, 1.3], xaxis: "bottom", curves: [pulses(pwmList, 1), { f: (t) => 0.5 + 0.42 * msg(t), cls: "s3" }] }),

      concept(P2, "PWM and the duty cycle", [
        KEY("\\cT{D} = \\dfrac{\\cT{\\tau}}{\\cT{T_s}}"),
        DEF([
          ["$\\tau$", 1, "Width of the pulse", "The time in which the signal is on"],
          ["$D$", 1, "Duty cycle", "The part of the slot that is on, from 0% to 100%"],
          ["$A$", 2, "Height of the pulses", "It is fixed. Noise on the flat top does no harm."],
        ], { gap: 12 }),
        T("Strength: a switch is enough to make PWM, and the average of the pulses follows the message."),
        T("Limit: the steep edges need a much wider channel than the message. So PWM mostly controls power."),
      ], [0.2, 0.5, 0.8].map((d) =>
        mini(170, { x: [0, 4], y: [0, 1.75], xticks: noTicks(0, 4, 1), curves: [pulses(range(0, 3, 1).map((i) => [i, i + d, 1]), 1, { x: [0, 3.999] })], spans: [[1, 1 + d, 1.18, 1, ""], [2, 3, 1.18, "0", ""]].slice(0, d === 0.2 ? 2 : 1), labels: [[1 + d / 2, 1.22, "$\\tau$", "b", "c1"], [3.98, 1.22, "$D = " + d + "$", "br", "c1"]].concat(d === 0.2 ? [[2.5, 1.22, "$T_s$", "b"]] : []) }))),

      concept(P2, "A comparator makes PWM", [
        T("A <b>comparator</b> compares the message with a sawtooth $c(t)$. Its output is $A$ while $m > c$, and else 0."),
        FL([
          ["Slot", T("In $T_s$, $c(t)$ rises from $-V_c$ to $V_c$: by $2V_c$.")],
          ["Pulse", T("In $\\tau$, it rises from $-V_c$ to $m$: by $m + V_c$.")],
          ["Ratio", T("It rises evenly, so times and rises have the same ratio:"), "\\cT{D} = \\dfrac{\\cT{\\tau}}{\\cT{T_s}} = \\dfrac{m + \\cH{V_c}}{2\\cH{V_c}} = \\dfrac{m}{2\\cH{V_c}} + \\dfrac{\\cancel{V_c}}{2\\cancel{V_c}}"],
        ], { labelw: 76, gap: 11, frag: false }),
        KEY("\\cT{D} = \\dfrac{1}{2} + \\dfrac{m}{2\\cH{V_c}}", { tone: "ans" }),
        T("A message outside $\\pm V_c$ saturates the modulator."),
      ], [
        W("pwmCircuit", { w: FW, h: 126 }),
        plot({ h: 232, x: [0, 3], y: [-1.15, 1.35], xticks: [], yticks: [[-1, "$-V_c$"], [0.4, "$m$"], [1, "$V_c$"]], grid: false, xlabel: "$t$", pad: { l: 58, r: 50, t: 18, b: 6 }, curves: range(0, 2, 1).map((i) => ({ f: (t) => -1 + 2 * (t - i), x: [i, i + 0.999], n: 2, cls: "s1" })).concat([{ f: () => 0.4, n: 2, cls: "s0" }]), vlines: [0.7, 1.7, 2.7].map((x) => [x, "sd pl-dash"]), dots: [0.7, 1.7, 2.7].map((x) => [x, 0.4, "f0 s0"]) }),
        plot({ h: 148, x: [0, 3], y: [0, 1.6], xticks: [], yticks: [[1, "$A$"]], grid: false, xlabel: "$t$", pad: { l: 58, r: 50, t: 14, b: 8 }, curves: [pulses(range(0, 2, 1).map((i) => [i, i + 0.7, 1]), 1, { x: [0, 2.9999] })], vlines: [0.7, 1.7, 2.7].map((x) => [x, "sd pl-dash"]), spans: [[1, 1.7, 1.16, 1, "$\\tau$"]] }),
      ]),

      { kind: "visual", part: P2, title: "Sawtooth or triangle",
        blocks: [
          T("Top: the message (black) and the carrier $c(t)$ of the comparator (blue). Bottom: the output. With a sawtooth, only the end of a pulse moves. With a triangle, both edges move, and the pulse stays in the middle of its slot. Inverters use the triangle. On the website, the buttons change the carrier."),
          W("pwmComp", { kind: "tri", n: 12 }),
        ] },

      example(P2, "Example: widths from a comparator", "The sawtooth goes from <b class='c2'>−4 V to 4 V</b> at <b class='c1'>20 kHz</b>. The samples are <b>1.6 V</b> and <b>−2.4 V</b>.", "both widths, and the sample for 90%", [
        ["Variables", T("$2V_c = 2 \\times 4 = 8$ V, $T_s = 1/20\\,000 = 50$ µs")],
        ["Equation", "\\cT{D} = \\dfrac{1}{2} + \\dfrac{m}{2\\cH{V_c}}, \\qquad \\cT{\\tau} = \\cT{D\\,T_s}"],
        ["1.6 V", "\\cT{D} = 0.5 + 1.6/8 = \\cT{0.7}", "\\cT{\\tau} = 0.7 \\times 50 = \\cT{35} \\text{ µs}"],
        ["−2.4 V", "\\cT{D} = 0.5 - 2.4/8 = \\cT{0.2}", "\\cT{\\tau} = 0.2 \\times 50 = \\cT{10} \\text{ µs}"],
        ["For 90%", "0.9 = 0.5 + m/8 \\;\\Rightarrow\\; m = 0.4 \\times 8 = 3.2 \\text{ V}"],
        ["ans", T("35 µs and 10 µs. A sample of 3.2 V gives 90%.")],
      ], [
        plot({ h: 210, x: [0, 100], y: [-4.8, 5.6], xticks: [0, 50, 100], yticks: [[-4, "−4"], 0, 4], grid: false, xlabel: "$t$ (µs)", ylabel: "$c(t)$ and $m$ (V)", pad: { l: 40, r: 88, t: 34, b: 42 }, curves: range(0, 1, 1).map((i) => ({ f: (t) => -4 + 8 * (t / 50 - i), x: [50 * i, 50 * i + 49.99], n: 2, cls: "s1" })).concat([{ f: () => 1.6, x: [0, 49.9], n: 2, cls: "s0" }, { f: () => -2.4, x: [50, 100], n: 2, cls: "s0" }]) }),
        plot({ h: 170, x: [0, 100], y: [0, 1.6], xticks: [0, 35, 60, 100], yticks: [], grid: false, xlabel: "$t$ (µs)", ylabel: "output", pad: { l: 40, r: 88, t: 30, b: 42 }, curves: [pulses([[0, 35, 1], [50, 60, 1]], 1, { x: [0, 99.99] })] }),
      ], { labelw: 112, gap: 5, show: [[1, 4]] }),

      concept(P2, "The average of a PWM signal", [
        T("In each slot, the voltage $v$ is $A$ from 0 to $\\tau$, and then 0."),
        FL([
          ["Area", T("The pulse is a rectangle with the height $A$ and the width $\\tau$:"), "\\text{area} = \\cH{A} \\times \\cT{\\tau}"],
          ["Average", T("Divide the area by the time of the slot. $\\tau/T_s$ is the duty cycle $D$:"), "\\cH{V_{\\text{avg}}} = \\dfrac{\\cH{A} \\times \\cT{\\tau}}{\\cT{T_s}} = \\cH{A} \\times \\cT{D}"],
          ["Numbers", T("With $A = 12$ V and $D = 40$%:"), "\\cH{V_{\\text{avg}}} = 0.4 \\times 12 = \\cH{4.8}\\ \\text{V}"],
        ], { labelw: 100, gap: 9, frag: false }),
        KEY("\\cH{V_{\\text{avg}}} = \\cT{D}\\cH{A}", { tone: "ans" }),
        T("The average follows $D$, and $D$ follows the message. A low-pass filter gives this average, so it gives the message back."),
      ], [
        plot({ h: 236, x: [0, 4], y: [0, 1.7], xticks: [], yticks: [[0.4, "$DA$"], [1, "$A$"]], grid: false, xlabel: "$t$", ylabel: "fixed $D = 0.4$", pad: { l: 78, r: 50, t: 34, b: 10 }, curves: [pulses(range(0, 3, 1).map((i) => [i, i + 0.4, 1]), 2, { x: [0, 3.999] }), { f: () => 0.4, n: 2, cls: "s3" }], spans: [[1, 1.4, 1.1, 1, ""]], labels: [[1.2, 1.13, "$\\tau$", "b", "c1"]] }),
        plot({ h: 236, x: [0, 8], y: [0, 1.35], xticks: [], yticks: [[0.5, "$A/2$"], [1, "$A$"]], grid: false, xlabel: "$t$", ylabel: "$D$ follows the message", pad: { l: 78, r: 50, t: 34, b: 10 }, curves: [pulses(pwmList, 2), { f: (t) => 0.5 + 0.42 * msg(t), cls: "s3" }] }),
      ]),

      concept(P2, "A switch loses less than a resistor", [
        T("A motor needs 12 V and 2 A, but the supply has 24 V. The motor gets $12 \\times 2 = 24$ W in both cases."),
        DEF([
          ["1", 2, "A resistor in series, always on", "It takes the other 12 V, so it heats with $12 \\times 2 = 24$ W. Half of the energy is lost."],
          ["2", 3, "A transistor as a switch, $D = 50$%", "Off: no current, so no loss. On: it is a resistor of only 0.05 Ω. It loses $0.05 \\times 2^2 = 0.2$ W for half of the time: 0.1 W."],
          ["3", 0, "The diode of the switch", "It carries the 2 A while the switch is off. At 0.7 V this is $0.7 \\times 2 = 1.4$ W for half of the time: 0.7 W."],
        ], { gap: 7 }),
        T("Efficiency: $24/(24 + 24) = 50$% with the resistor, and $24/(24 + 0.1 + 0.7) = 97$% with the switch."),
      ], plot({ h: 420, x: [0, 4], y: [0, 30], xaxis: "bottom", xticks: [[1, "resistor"], [3, "switch"]], yticks: [[24, "24"]], grid: false, ylabel: "power (W)", pad: { l: 44, r: 30, t: 40, b: 42 },
        curves: [pulses([[0.3, 0.9, 24]], 3, { x: [0.2999, 0.9001] }), pulses([[1.1, 1.7, 24]], 2, { x: [1.0999, 1.7001] }), pulses([[2.3, 2.9, 24]], 3, { x: [2.2999, 2.9001] }), pulses([[3.1, 3.7, 0.8]], 2, { x: [3.0999, 3.7001] })],
        labels: [[0.6, 24.6, "motor", "b", "c3"], [1.4, 24.6, "loss", "b", "c2"], [2.6, 24.6, "motor", "b", "c3"], [3.4, 1.5, "loss<br>0.8 W", "b", "c2"]] })),

      concept(P2, "The speed of a DC motor", [
        FL([
          ["On", T("The switch closes. The motor has the full voltage $A$, and its current rises.")],
          ["Off", T("The switch opens. The coil of the motor keeps the current going, now through the diode. The motor has about 0 V, and its current falls slowly.")],
          ["Average", T("The coil is a low-pass filter for the current. So only the average voltage counts:"), "\\cH{V_{\\text{avg}}} = \\cT{D}\\cH{A}"],
          ["Speed", T("The speed of a DC motor is almost proportional to $V_{\\text{avg}}$. So $D$ sets the speed.")],
        ], { labelw: 104, gap: 14, frag: false }),
        T("Drives often switch at 16 kHz or more, because most people cannot hear such a high tone."), SP(1),
      ], (() => {
        const D = 0.6, tauL = 1.6, a = exp(-D / tauL), b = exp(-(1 - D) / tauL), lo = (1 - a) * b / (1 - a * b), hi = 1 - (1 - lo) * a;
        const i = (t) => { const u = t - floor(t); return u < D ? 1 - (1 - lo) * exp(-u / tauL) : hi * exp(-(u - D) / tauL); };
        return [
          W("chopper", { w: FW, h: 210 }),
          mini(136, { x: [0, 4], y: [0, 1.75], curves: [pulses(range(0, 3, 1).map((k) => [k, k + D, 1]), 2, { x: [0, 3.999] }), { f: () => D, n: 2, cls: "s3" }], labels: [[0.05, 1.8, "$v$, and <span class='c3'>its average</span>", "tl", "c2"]] }),
          mini(136, { x: [0, 4], y: [0, 1.05], curves: [{ f: i, cls: "s0", n: 1600 }], labels: [[0.05, 1.08, "current of the motor", "tl"]] }),
        ];
      })()),

      example(P2, "Example: the motor of a conveyor", "A DC motor turns <b>2400</b> times per minute at its full voltage of <b class='c2'>48 V</b>. The sawtooth goes from <b class='c2'>−5 V to 5 V</b> at <b class='c1'>20 kHz</b>, so $T_s = 50$ µs.", "$V_{\\text{avg}}$, $\\tau$ and $m$ for 1500 per minute", [
        ["Duty cycle", T("The speed follows $V_{\\text{avg}}$: $\\cT{D} = 1500/2400 = \\cT{0.625}$")],
        ["Voltage", "\\cH{V_{\\text{avg}}} = \\cT{D}\\cH{A} = 0.625 \\times 48 = \\cH{30} \\text{ V}"],
        ["Width", "\\cT{\\tau} = \\cT{D\\,T_s} = 0.625 \\times 50 = \\cT{31.25} \\text{ µs}"],
        ["Control", rule("D = 0.5 + m/(2V_c), \\; 2V_c = 10 \\text{ V}"), "0.625 = 0.5 + m/10", "m = 0.125 \\times 10 = 1.25 \\text{ V}"],
        ["ans", T("30 V, 31.25 µs, and $m = 1.25$ V")],
      ], plot({ h: 320, x: [0, 1.12], y: [0, 3000], xaxis: "bottom", xticks: [[0, "0"], [0.5, "50%"], [1, "100%"]], yticks: [[1200, "1200"], [2400, "2400"]], xlabel: "$D$", ylabel: "turns per minute", pad: { l: 74, r: 50, t: 34, b: 42 }, curves: [{ f: (d) => 2400 * d, x: [0, 1], cls: "s0", n: 2 }], dots: [[0.625, 1500, "f3 s3"]], labels: [[0.6, 1560, "1500", "br", "c3"]] }), { gap: 11, labelw: 132 }),

      (() => {
        const N = 12, mm = (t) => 0.8 * sin(TAU * t), c = (t) => { const u = ((t * N) % 1 + 1) % 1; return abs(4 * u - 2) - 1; };
        const tri = { f: c, cls: "s1 pl-thin", n: 2401 };
        return concept(P2, "A sine wave from PWM: the inverter", [
          T("An <b>inverter</b> makes AC from DC. Its switches give $+A$ or $-A$. Here $A = 300$ V."),
          FL([
            ["50%", T("$+A$ and $-A$ last equally long. The average is 0.")],
            ["90%", T("$+A$ lasts for 90% of the slot, and $-A$ for 10%:"), "0.9 \\times 300 - 0.1 \\times 300 = \\cH{240}\\ \\text{V}"],
            ["10%", T("$-A$ lasts longer, so the average is negative:"), "0.1 \\times 300 - 0.9 \\times 300 = \\cH{-240}\\ \\text{V}"],
            ["Sine", T("The message is a sine of 50 Hz. It moves $D$ up and down between 90% and 10%, so the average is a sine of 50 Hz, too.")],
          ], { labelw: 72, gap: 16, frag: false }),
          T("A filter stops the fast pulses and passes only this average. So the output is a sine with the peak 240 V."),
        ], [
          mini(200, { x: [0, 1], y: [-1.15, 1.75], curves: [tri, { f: mm, cls: "s0" }], labels: [[0.02, 1.8, "message, and <span class='c1'>triangle</span>", "tl"]] }),
          mini(218, { x: [0, 1], y: [-1.2, 1.75], curves: [{ f: (t) => (mm(t) > c(t) ? 1 : -1), x: [0, 0.99999], cls: "s2 pl-thin", fill: "f2", n: 3000 }, { f: mm, cls: "s3" }], labels: [[0.02, 1.8, "$\\pm A$, and <span class='c3'>its average</span>", "tl", "c2"]] }),
          T("Uses: solar inverters, motor drives, uninterruptible power supplies"),
        ]);
      })(),

      inClass(1, 2, 2, practice(P2, "Practice: the motor of a forklift", "The motor of a forklift makes 2000 turns per minute at 80 V. A PWM drive with a sawtooth from −10 V to 10 V at 16 kHz must give 1300 turns per minute. Find the duty cycle, the average voltage, the pulse width and the control voltage. The motor takes 50 A. How much power would be lost if a resistor in series set the speed?", [
        ["Duty cycle", "\\cT{D} = 1300/2000 = \\cT{0.65}"],
        ["Voltage", "\\cH{V_{\\text{avg}}} = \\cT{D}\\cH{A} = 0.65 \\times 80 = \\cH{52}\\ \\text{V}"],
        ["Width", "\\cT{T_s} = 1/16\\,000 = \\cT{62.5}\\ \\text{µs}", "\\cT{\\tau} = \\cT{D\\,T_s} = 0.65 \\times 62.5 = \\cT{40.6}\\ \\text{µs}"],
        ["Control", rule("D = 0.5 + m/(2V_c), \\quad 2V_c = 20\\ \\text{V}"), "m = (0.65 - 0.5) \\times 20 = 3\\ \\text{V}"],
        ["Resistor", "(80 - 52) \\times 50 = 28 \\times 50 = \\cH{1400}\\ \\text{W}"],
        ["ans", T("65%, 52 V, 40.6 µs, 3 V. Lost: 1400 W")],
      ], plot({ h: 240, x: [0, 3], y: [-12, 14], xticks: [], yticks: [[-10, "−10"], [0, "0"], [10, "10"]], grid: false, xlabel: "$t$", ylabel: "sawtooth (V)", pad: { l: 52, r: 50, t: 34, b: 10 }, curves: range(0, 2, 1).map((i) => ({ f: (t) => -10 + 20 * (t - i), x: [i, i + 0.999], n: 2, cls: "s0" })) }), { gap: 5, labelw: 116 })),

      /* ---------------- 3. PPM, and choosing a modulation ---------------- */
      divider(P3, { y: [-0.1, 1.3], xaxis: "bottom", curves: [pulses(ppmList, 4)], vlines: range(0.5, 7.5, 1).map((x) => [x, "sd pl-dash pl-thin"]) }),

      concept(P3, "PPM and its rest position", [
        KEY("\\cS{t_p} = \\cS{t_0} + \\cS{k_t}\\,m"),
        DEF([
          ["$t_0$", 4, "Rest position, for $m = 0$", "It is often near the middle of the slot."],
          ["$k_t$", 4, "Shift of the pulse for 1 V", "$m > 0$: the pulse is later. $m < 0$: it is earlier."],
          ["$i$", 1, "Number of the pulse", "Pulse $i$ comes at the time $iT_s + t_p$."],
        ], { gap: 12 }),
        T("Strength: all pulses are equal and short. The transmitter needs little energy, and its power is constant."),
        T("Limit: the receiver must know where each slot starts. It needs <b>synchronization</b>: a clock that runs with the clock of the transmitter."),
      ], (() => {
        const v = [0.7, -0.6, 0, 0.4], p = v.map((m, i) => i + 0.45 + 0.4 * m), post = (x, h) => ({ f: (t) => (t > x ? h : 0), x: [x, x + 1e-6], n: 2, cls: "sd pl-dash" });
        return [
          plot({ h: 200, x: [0, 4], y: [-1, 1.3], xticks: noTicks(0, 4, 1), yticks: [], xlabel: "$t$", ylabel: "samples $m$", pad: { l: 14, r: 50, t: 34, b: 8 }, stems: [stems((t) => v[floor(t)], 0.02, 1, 4, "0")], dots: [[2.02, 0, "fb s0"]] }),
          plot({ h: 282, x: [0, 4], y: [0, 2.1], xticks: [[0, "0"], [1, "$T_s$"], [2, "$2T_s$"], [3, "$3T_s$"], [4, "$4T_s$"]], yticks: [], xlabel: "$t$", ylabel: "PPM", pad: { l: 14, r: 50, t: 34, b: 42 },
            curves: [pulses(p.map((x) => [x, x + 0.09, 1]), 4, { x: [0, 3.999] })].concat(v.map((m, i) => post(i + 0.45, 1.4))), spans: [[0, 0.45, 0.42, "0", ""], [0.45, p[0], 1.25, 4, ""], [p[1], 1.45, 1.25, 4, ""], [3.45, p[3], 1.25, 4, ""]], labels: [[0.59, 1.36, "$k_tm$", "b", "c4"], [0.21, 0.46, "$t_0$", "b"]] }),
        ];
      })()),

      concept(P3, "Noise moves an edge only a little", [
        T("The receiver decides at the level $A/2$ if a pulse is there. So only the noise at the edge counts. Numbers: $A = 10$ V, $t_r = 2$ µs, $v_n = 0.5$ V, $k_t = 5$ µs/V."),
        FL([
          ["Slope", T("The edge rises by $A$ in the rise time $t_r$:"), "\\text{slope} = \\cH{A}/\\cT{t_r} = 10/2 = 5\\ \\text{V/µs}"],
          ["Shift", T("A noise voltage $v_n$ moves the edge by"), "\\cS{\\Delta t} = \\cH{v_n}/\\text{slope} = 0.5/5 = \\cS{0.1}\\ \\text{µs}"],
          ["Message", T("1 V of the message is a shift of $k_t$:"), "\\text{error of } m = \\cS{\\Delta t}/\\cS{k_t} = 0.1/5 = 0.02\\ \\text{V}"],
        ], { labelw: 104, gap: 16, frag: false }),
        T("The noise is 0.5 V, but the error is only 0.02 V. In PAM, all the noise would go into the height, which is the message. Steep edges make the error small, but they need a wide channel."),
      ], [
        plot({ h: 380, x: [0, 4], y: [0, 1.4], xticks: [[1, ""], [3, ""]], yticks: [[0.5, "$A/2$"], [1, "$A$"]], grid: false, xlabel: "$t$", ylabel: "one edge", pad: { l: 64, r: 50, t: 34, b: 46 },
          curves: [{ f: (t) => Math.max(0, Math.min(1, (t - 1) / 2)), cls: "s0", n: 1200 }, { f: (t) => Math.max(0.22, Math.min(1.22, 0.22 + (t - 1) / 2)), cls: "s2 pl-dash", n: 1200 }], hlines: [[0.5, "sd pl-dash"]],
          rises: [[3.6, 1, 1.22, 2, ""]], spans: [[1.56, 2, 0.5, 4, ""], [1, 3, 0.06, 1, ""]], labels: [[1.5, 0.52, "$\\Delta t$", "br", "c4"], [3.5, 1.24, "$v_n$", "br", "c2"], [2.3, 0.08, "$t_r$", "b", "c1"]] }),
        T("Black: the clean edge. Orange: the same edge with the noise voltage $v_n$ added."),
      ]),

      example(P3, "Example: the message from the position", "A PPM pulse stands at <b class='c4'>24 µs</b> for <b>−1 V</b>, and at <b class='c4'>42 µs</b> for <b>2 V</b>. The message is at most ±4 V. Two more pulses stand at <b class='c4'>36 µs</b> and <b class='c4'>60 µs</b>.", "their messages", [
        ["Constant", "\\cS{k_t} = \\dfrac{\\text{change of } \\cS{t_p}}{\\text{change of } m} = \\dfrac{42 - 24}{2 - (-1)} = \\cS{6} \\text{ µs/V}"],
        ["Rest", "\\cS{t_0} = \\cS{t_p} - \\cS{k_t}m = 42 - 6 \\times 2 = \\cS{30} \\text{ µs}"],
        ["36 µs", "m = (\\cS{t_p} - \\cS{t_0})/\\cS{k_t} = (36 - 30)/6 = 1 \\text{ V}"],
        ["60 µs", "m = (60 - 30)/6 = 5 \\text{ V} > 4 \\text{ V}"],
        ["ans", T("1 V. The second pulse is outside the range: the modulator saturates, and the value is not reliable.")],
      ], plot({ h: 330, x: [-5, 6], y: [0, 74], xaxis: "bottom", xticks: [[-4, "−4"], [-1, "−1"], [2, "2"], [4, "4"]], yticks: [24, 30, 42, 60], xlabel: "$m$ (V)", ylabel: "$t_p$ (µs)", pad: { l: 44, r: 88, t: 34, b: 42 }, curves: [{ f: (m) => 30 + 6 * m, x: [-4, 4], n: 2, cls: "s4" }, dashed((m) => 30 + 6 * m, { x: [4, 5.6], n: 2 })], dots: [[-1, 24, "f0 s0"], [2, 42, "f0 s0"], [1, 36, "f3 s3"], [5, 60, "fb s4"]] }), { labelw: 112, gap: 15, show: [[0, 4]] }),

      QUICK(P3, "pulse width and pulse position", [
        ["A sawtooth goes from −5 V to 5 V, with $T_s = 100$ µs. Find the pulse width for $m = 2$ V.", "\\cT{D} = \\dfrac{1}{2} + \\dfrac{m}{2V_c} = 0.5 + \\dfrac{2}{2 \\times 5} = 0.7", "\\cT{\\tau} = \\cT{D}\\,\\cT{T_s} = 0.7 \\times 100 = \\cT{70}\\ \\text{µs}"],
        ["These pulses are 20 V high. Find the average voltage.", "\\cH{V_{\\text{avg}}} = \\cT{D}\\cH{A} = 0.7 \\times 20 = \\cH{14}\\ \\text{V}"],
        ["A PPM pulse is at 20 µs for 0 V and at 32 µs for 3 V. Find the message for 28 µs.", "\\cS{k_t} = \\dfrac{32 - 20}{3 - 0} = \\dfrac{12}{3} = \\cS{4}\\ \\text{µs/V}", "m = \\dfrac{28 - 20}{4} = \\dfrac{8}{4} = \\cH{2}\\ \\text{V}"],
        ["The same modulator takes at most ±4 V. A pulse is at 40 µs. Is its message right?", "m = \\dfrac{40 - 20}{4} = 5\\ \\text{V} > 4\\ \\text{V}", T("No. The modulator saturates, so the message is not reliable.")],
      ]),

      { kind: "concept", part: P3, title: "PAM, PWM and PPM compared",
        blocks: [TB(["", "PAM", "PWM", "PPM"], [
          ["Message", "in the height", "in the width", "in the position"],
          ["Strengths", "Simple, with the narrowest channel of the three", "Little noise. A switch makes it with almost no loss.", "Little noise. Short, equal pulses need little energy."],
          ["Limits", "All noise at the pulse goes into the message.", "Wide channel, and the power is not constant", "Wide channel, and the receiver needs an exact clock"],
          ["Receiver", "A filter", "A filter, or the load itself", "A clock and a filter"],
          ["Uses", "Input of a converter, short lines with many signals", "Speed of motors, inverters, light, heating", "Infrared and optical links, transponders of aircraft"],
        ], { full: true, widths: [130, 330, 330, 330] }),
        T("Choose PAM when the samples go only a short way. Choose PWM when the pulses control power. Choose PPM when the transmitter has little energy.")] },

      { kind: "concept", part: P3, title: "AM, FM, PM and PWM compared",
        blocks: [(() => {
          const P = "<b class='c3'>+</b> ", N = "<b class='c2'>−</b> ";
          return TB(["", "AM (amplitude)", "FM (frequency)", "PM (phase)", "PWM (width)"], [
            ["Noise", N + "Noise changes the amplitude.", P + "The receiver ignores the amplitude.", P + "As in FM", P + "Only the edges count."],
            ["Bandwidth", P + "Narrow: $2W$", N + "Wide", N + "Wide", N + "Very wide, for steep edges"],
            ["Power", N + "Most of it is in the carrier.", P + "Constant: the amplifier is efficient", P + "As in FM", P + "Almost no loss in the switch"],
            ["Circuit", P + "Simple receiver", N + "Complex receiver", N + "Receiver with an exact phase", P + "One output of a microcontroller"],
            ["Two uses", "Medium-wave radio, aircraft radio", "FM radio, two-way radio", "Data on Wi-Fi and on satellite links", "Speed of motors, inverters"],
          ], { full: true, widths: [130, 250, 255, 240, 245] });
        })(),
        T("AM, FM and PM change a sine, so an antenna can send them. PWM controls power. With AM, two stations on one frequency are both heard. With FM, only the stronger one is heard.")] },

      example(P3, "Example: the light in a greenhouse", "A microcontroller must set LED lamps of <b class='c2'>100 W</b> between <b>10%</b> and <b>100%</b>. Its outputs give only 0 V or 5 V.", "AM, FM, PM or PWM? Two reasons", [
        ["Task", T("Set the average power of a lamp.")],
        ["Not these", T("AM, FM and PM change a sine. These outputs cannot make a sine.")],
        ["Reason 1", T("An output of 0 V or 5 V is enough to switch a transistor on and off.")],
        ["Reason 2", T("The transistor is only on or off, so it loses little power.")],
        ["ans", T("PWM, with $D$ from 10% to 100%")],
      ], [
        W("chain", { w: FW, h: 80, blocks: [["Controller", "", ""], ["Transistor", "", ""]] }),
        mini(134, { x: [0, 4], y: [0, 1.8], curves: [pulses(range(0, 3, 1).map((i) => [i, i + 0.1, 1]), 1, { x: [0, 3.999] })], labels: [[0.12, 1.88, "$D = 10$%: 10 W", "tl", "c1"]] }),
        mini(134, { x: [0, 4], y: [0, 1.8], curves: [pulses(range(0, 3, 1).map((i) => [i, i + 0.7, 1]), 1, { x: [0, 3.999] })], labels: [[0.12, 1.88, "$D = 70$%: 70 W", "tl", "c1"]] }),
      ], { gap: 9, show: [[1, 5], [2, 5]] }),

      inClass(2, 1, 2, practice(P3, "Practice: a sensor on a high-voltage line", "A sensor on a 115 kV line sends its current through an optical fibre with PPM. In a test, 400 A gives a pulse at 56 µs after the start of the slot, and −600 A gives a pulse at 16 µs. The sensor is linear up to ±1000 A. Where is the pulse for 0 A? Which current belongs to 24 µs? During a fault, the pulse comes at 84 µs. Can the operator trust this value?", [
        ["Constant", "\\cS{k_t} = \\dfrac{56 - 16}{400 - (-600)} = \\dfrac{40}{1000} = \\cS{0.04} \\text{ µs/A}"],
        ["Rest", "\\cS{t_0} = \\cS{t_p} - \\cS{k_t}m = 56 - 0.04 \\times 400 = \\cS{40} \\text{ µs}"],
        ["24 µs", "m = \\dfrac{\\cS{t_p} - \\cS{t_0}}{\\cS{k_t}} = \\dfrac{24 - 40}{0.04} = {-}400 \\text{ A}"],
        ["84 µs", "m = \\dfrac{84 - 40}{0.04} = \\dfrac{44}{0.04} = 1100 \\text{ A} > 1000 \\text{ A}"],
        ["ans", T("40 µs, −400 A. No: above 1000 A the sensor saturates.")],
      ], mini(230, { x: [0, 100], y: [0, 1.6], xaxis: "bottom", pad: { l: 10, r: 60, t: 34, b: 42 }, xticks: [0, 16, 56, 100], xlabel: "µs", curves: [pulses([[16, 19, 1], [56, 59, 1]], "0", { x: [0, 99.9] })], labels: [[17.5, 1.05, "−600 A", "b"], [57.5, 1.05, "400 A", "b"]] }), { gap: 10, labelw: 108 })),

      inClass(2, 2, 2, practice(P3, "Practice: four systems, four modulations", "Choose AM, FM, PM or PWM for each system, and give two reasons for each choice: (a) the voice radio of an airport, where two aircraft on one frequency must both be heard, (b) a wireless microphone in a factory with many motors, (c) the heater of a railway switch that needs 20% to 100% of its power, (d) a satellite that sends bits and has little electric power.", [
        ["", T("AM: the two signals add, so both are heard. The receiver is simple, and the band is narrow.")],
        ["", T("FM: the receiver ignores the noise in the amplitude. The wide band gives a good sound.")],
        ["", T("PWM: the switch loses almost no power. The heater takes the average, so no filter is needed.")],
        ["", T("PM: with a constant amplitude, the amplifier is efficient. A step of the phase carries a bit exactly.")],
      ], [["2 aircraft", "Tower"], ["Microphone", "Receiver"], ["Controller", "Heater"], ["Satellite", "Ground"]].map((b) => W("chain", { w: FW, h: 78, blocks: b.map((x) => [x, "", ""]) })), { labelw: 0, letters: true, rowh: 78, gap: 8 })),

    ];

    const atHome = [

      home(P3, false, solved(P3, "Example: one message, three recordings", "Three modulators send the same message. For 0 V, the PAM pulse is 3 V high, the PWM pulse is 50 µs wide, and the PPM pulse stands at 40 µs. Each volt adds 0.5 V, 10 µs and 8 µs. A receiver measures 4.2 V, 70 µs and 56 µs. Which message does each recording give? One is different. What is the most likely reason?", [
        ["Equation", "m = (\\text{value} - \\text{rest value})/\\text{constant}"],
        ["PAM", "m = (4.2 - 3)/0.5 = 1.2/0.5 = 2.4 \\text{ V}"],
        ["PWM", "m = (70 - 50)/10 = 20/10 = 2 \\text{ V}"],
        ["PPM", "m = (56 - 40)/8 = 16/8 = 2 \\text{ V}"],
        ["ans", T("2.4 V, 2 V and 2 V. Noise of 0.2 V was added to the height of the PAM pulse. It hardly moves the edges.")],
      ], [
        mini(94, { x: [0, 100], y: [0, 7], xaxis: "bottom", curves: [pulses([[0, 40, 4.2]], 2, { x: [0, 99.9] })], labels: [[44, 4.4, "4.2 V high", "tl", "c2"]] }),
        mini(94, { x: [0, 100], y: [0, 1.7], xaxis: "bottom", curves: [pulses([[0, 70, 1]], 1, { x: [0, 99.9] })], labels: [[74, 1, "70 µs", "tl", "c1"]] }),
        mini(94, { x: [0, 100], y: [0, 1.7], xaxis: "bottom", curves: [pulses([[56, 64, 1]], 4, { x: [0, 99.9] })], labels: [[52, 1, "56 µs", "tr", "c4"]] }),
      ], { labelw: 104, gap: 12 })),

      home(P3, true, solved(P3, "Example: three pulses and a late clock", "A PPM receiver uses slots of 100 µs. The rest position is in the middle of the slot, and 1 V moves the pulse by 8 µs. Three pulses arrive 62 µs, 134 µs and 282 µs after the start of the first slot. Which voltages were sent? On another day, the clock of the receiver is 4 µs late. Which voltages does it show then? What can the transmitter add to prevent this error?", [
        ["Positions", "\\cS{62}, \\;\\; 134 - 100 = \\cS{34}, \\;\\; 282 - 200 = \\cS{82} \\text{ µs}"],
        ["Equation", "m = (\\cS{t_p} - \\cS{t_0})/\\cS{k_t} = (\\cS{t_p} - 50)/8"],
        ["Voltages", "12/8 = 1.5, \\quad {-}16/8 = -2, \\quad 32/8 = 4 \\text{ V}"],
        ["Late clock", T("Each position seems 4 µs shorter:"), "{-}4/8 = -0.5 \\text{ V}: \\quad 1, \\;\\; {-}2.5, \\;\\; 3.5 \\text{ V}"],
        ["ans", T("1.5, −2, 4 V. Late: 0.5 V less.<br>Send a known pulse regularly.")],
      ], mini(230, { x: [0, 300], y: [0, 1.6], xaxis: "bottom", pad: { l: 10, r: 60, t: 34, b: 42 }, xticks: [0, 100, 200, 300], grid: true, xlabel: "µs", curves: [pulses([62, 134, 282].map((x) => [x, x + 5, 1]), "0", { x: [0, 299.9] })] }), { gap: 13 })),

    ];
    return { lecture, atHome };
  })();

  /* ==================== slides with the figures of Chapter 8 ==================== */
  const from8 = (() => {
    // a small graph without numbers
    const mini = (h, o) => W("fnplot", Object.assign({ w: FW, h, x: [0, 4], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", xlabel: "$t$", xlabelAnchor: "bl", pad: { l: 10, r: 40, t: 18, b: 4 } }, o));
    // a small spectrum
    const spec = (h, o) => mini(h, Object.assign({ x: [0, 10], y: [0, 1.35], xaxis: "bottom", xlabel: "$f$", pad: { l: 10, r: 40, t: 12, b: 10 } }, o));
    const plane = (kind, h) => W("tfPlane", { w: FW, h, kind });
    const bar = (h, o) => W("slotBar", Object.assign({ w: FW, h }, o));
    // the colours of the users A, B, C, D
    const U = [1, 2, 4, 0], NAME = ["A", "B", "C", "D"];
    // the band of one channel: a trapezoid around c with the half width hw
    const band = (c, hw, k, top, o) => Object.assign({ f: (f) => (top || 1) * Math.max(0, Math.min(1, (hw - abs(f - c)) / (0.22 * hw))), x: [c - hw, c + hw], n: 200, cls: "s" + k, fill: "f" + k }, o);
    // values that last one unit of time each: chips and bits
    const steps = (v, cls, o) => Object.assign({ f: (t) => v[Math.min(v.length - 1, Math.max(0, floor(t)))], x: [0, v.length - 1e-6], n: 2400, cls }, o);
    const w1 = [1, 1, 1, 1], w2 = [1, -1, 1, -1], w3 = [1, 1, -1, -1], w4 = [1, -1, -1, 1];
    const spread = (d, c) => d.flatMap((b) => c.map((x) => b * x)), add = (...v) => v[0].map((_, k) => v.reduce((s, x) => s + x[k], 0));
    // the 32 slots of an E1 frame in four rows; use(k) = [colour, opacity]
    const e1Grid = (h, use) => bar(h, { T: 8, rows: [0, 1, 2, 3].map((r) => ({ y: 6 + r * (h - 8) / 4, h: (h - 8) / 4 - 6, slots: range(0, 7, 1).map((c) => { const k = 8 * r + c, [col, op] = use(k); return [c, 1, col, String(k), op]; }) })) });

    const lecture = [

      /* ---------------- 4. Sharing a channel, and FDM ---------------- */
      divider(P4, W("muxSys", { w: FW, h: 340, lw: 34, in: NAME, box: ["", ""] })),

      concept(P4, "What multiplexing is", DEF([
        ["1", 0, "Multiplexer (MUX)", "It combines the signals of several sources into one signal for the channel."],
        ["2", 0, "Channel", "One cable, one fibre or one frequency band carries all the signals together."],
        ["3", 0, "Demultiplexer (DEMUX)", "It separates the signals again, and gives each one to its own receiver."],
      ], { rowh: 114, gap: 14 }), W("muxSys", { w: FW, h: 370, lw: 88, rw: 88, in: ["relay", "meter", "phone", "camera"], out: ["relay", "meter", "phone", "camera"], mid: "one channel" }),
        { top: [T("<b>Multiplexing</b> sends several signals over one channel. The signals must not disturb each other, so that the receiver can separate them.")],
          bottom: [T("When the users are in different places, such as mobile phones, the same methods are called <b>multiple access</b>.")] }),

      concept(P4, "Why several signals share one channel", DEF([
        ["1", 0, "A channel costs more than the equipment", "A new cable between two substations needs work along the whole line. A multiplexer is only one box at each end."],
        ["2", 1, "There is only one radio spectrum", "All radio services use the same air. Each service can only have a part of the frequencies."],
        ["3", 2, "One signal does not fill the channel", "A protection relay sends 64 kb/s. One fibre can carry 10 Gb/s: more than 150 000 times as much."],
      ], { rowh: 154, gap: 14 }), [
        W("site", { kind: "line", w: FW, h: 156, label: "30 km" }),
        spec(156, { y: [0, 1.8], pad: { l: 10, r: 40, t: 18, b: 10 }, curves: [band(1.2, 0.8, 1), band(3.6, 1, 2), band(6.1, 0.9, 4), band(8.6, 0.8, 0)], labels: [[1.2, 1.06, "FM", "b", "c1"], [3.6, 1.06, "TV", "b", "c2"], [6.1, 1.06, "5G", "b", "c4"], [8.6, 1.06, "Wi-Fi", "b"]] }),
        bar(156, { T: 100, rows: [{ y: 46, h: 60, slots: [[0, 100, "n", "not used"], [0, 1.4, 2, "", 0.9]] }], labels: [[0, 24, "one relay", "l", "c2"], [100, 130, "one fibre", "r", ""]] }),
      ]),

      concept(P4, "Four ways to divide a channel", DEF([
        ["$f$", 0, "Frequency-division multiplexing (FDM)", "Each signal has its own band all the time. For light: wavelength-division multiplexing (WDM)."],
        ["$t$", 0, "Time-division multiplexing (TDM)", "Each signal has the whole band, but only in its own time slots."],
        ["±1", 0, "Code-division multiple access (CDMA)", "All signals use the whole band all the time. Each signal has its own code."],
        ["$\\Delta f$", 0, "Orthogonal FDM (OFDM)", "The band has many narrow subcarriers. Each user gets some of them for a short time."],
      ], { rowh: 121, gap: 10 }), ["fdm", "tdm", "cdma", "ofdma"].map((k) => plane(k, 123))),

      concept(P4, "From four messages to one signal", DEF([
        ["1", 2, "Modulate", "Each message gets its own carrier frequency. Modulation moves its spectrum there."],
        ["2", 0, "Add", "The channel carries the sum of all the modulated signals."],
        ["3", 3, "Filter", "In the receiver, a band-pass filter passes one channel and stops the others."],
        ["4", 2, "Demodulate", "The demodulator moves this channel back to 0 Hz. The message is there again."],
      ], { rowh: 121, gap: 10 }), (() => {
        const base = { f: (f) => Math.max(0, 1 - Math.pow(f / 1.1, 2) * 0.6) * (f < 1.1 ? 1 : 0), x: [0, 1.11], n: 600, cls: "s2", fill: "f2" }, fs = [2.3, 4.7, 7.1, 9.5], X = [0, 10.8];
        const four = (g) => fs.map((c, i) => band(c, 0.95, g && i !== 1 ? "d" : U[i], g ? 0.78 : 1));
        return [
          spec(123, { x: X, curves: [Object.assign({}, base, { cls: "s2 pl-dash", fill: null }), band(4.7, 0.95, 2)], arrows: [[1.3, 0.5, 3.5, 0.5, 2]], labels: [[4.7, 1.02, "$f_2$", "b", "c2"], [0.52, 0.42, "B", "c", "c2"]] }),
          spec(123, { x: X, curves: four(false), labels: fs.map((c, i) => [c, 1.02, "$f_" + (i + 1) + "$", "b", "c" + U[i]]) }),
          spec(123, { x: X, curves: four(true).concat({ f: (f) => (abs(f - 4.7) < 1.15 ? 1.22 : 0), x: [3.3, 6.1], n: 1400, cls: "s3 pl-dash" }), labels: [[6.05, 1.42, "filter", "tl", "c3"]] }),
          spec(123, { x: X, curves: [base], labels: [[1.4, 0.75, "message B", "l", "c2"]] }),
        ];
      })()),

      (() => {
        const X = [0, 10], H = (f, bw, p) => 1.18 / (1 + Math.pow(abs(f - 5) / bw, p));
        const row = (gap, ideal) => {
          const c = 2.6 + gap, near = [5 - c, 5 + c], leak = (k) => { const b = band(near[k], 1.3, 5); return { f: (f) => Math.min(b.f(f), H(f, 1.5, 10)), x: b.x, n: 500, cls: "none", fill: "f5" }; };
          return spec(150, { x: X, pad: { l: 10, r: 40, t: 18, b: 10 }, curves: [band(near[0], 1.3, "d"), band(5, 1.3, 2), band(near[1], 1.3, "d")].concat(ideal ? [{ f: (f) => (abs(f - 5) < 1.3 ? 1.18 : 0), n: 2400, cls: "s3" }] : [{ f: (f) => H(f, 1.5, 10), n: 900, cls: "s3" }].concat(gap ? [] : [leak(0), leak(1), leak(0), leak(1)])),
            labels: [[near[0], 0.45, "1", "c"], [5, 0.45, "2", "c", "c2"], [near[1], 0.45, "3", "c"]].concat(ideal ? [[6.5, 1.36, "filter", "tl", "c3"]] : []) });
        };
        return concept(P4, "Why FDM needs guard bands", DEF([
          ["1", 3, "An ideal filter: no gap is necessary", "It passes channel 2 and stops the others exactly at the edge. Nobody can build this filter."],
          ["2", 2, "A real filter without a gap", "Its curve falls slowly, so a part of channels 1 and 3 (red) also passes. This disturbance is called <b>crosstalk</b>."],
          ["3", 1, "A real filter with guard bands", "A <b>guard band</b> is an empty band between two channels. The curve falls inside it, so the neighbours are stopped."],
        ], { rowh: 146, gap: 14 }), [row(0, true), row(0, false), row(0.75, false)]);
      })(),

      concept(P4, "The bandwidth of N channels", [
        FL([
          ["Channels", T("$N$ channels, each with the bandwidth $B_s$:"), "N\\cT{B_s}"],
          ["Gaps", T("4 channels have 3 gaps, so $N$ channels have $N - 1$ guard bands $B_g$:"), "(N - 1)\\cT{B_g}"],
          ["Add", T("The total bandwidth $B_T$ is the sum:")],
        ], { labelw: 112, gap: 14, frag: false }),
        KEY("\\cT{B_T} = N\\cT{B_s} + (N - 1)\\cT{B_g}", { tone: "ans" }),
        T("For 4 channels of 100 kHz with gaps of 20 kHz: $B_T = 4 \\times 100 + 3 \\times 20 = 460$ kHz."),
      ], [
        plot({ h: 240, x: [0, 10.4], y: [0, 2.1], xaxis: "bottom", xticks: [], yticks: [], yaxisLine: false, grid: false, xlabel: "$f$", pad: { l: 10, r: 40, t: 40, b: 46 },
          curves: range(0, 3, 1).map((i) => band(1 + 2.8 * i, 1, 1)), spans: [[0, 10.4, 2, 1, "$B_T$"], [0, 2, 1.25, 1, "$B_s$"], [4.8, 5.6, 1.25, 1, "$B_g$"]] }),
        T("The bandwidth $B_s$ of one channel comes from its modulation. $W$ is the highest message frequency."),
        DEF([["AM", 1, "$B_s = 2W$", "two sidebands"], ["SSB", 1, "$B_s = W$", "single sideband"]], { gap: 8 }),
      ]),

      concept(P4, "The largest number of channels", [
        T("Often the band $B_T$ is given, and the number of channels $N$ is unknown. Here $B_T = 520$ kHz, $B_s = 100$ kHz and $B_g = 40$ kHz."),
        FL([
          ["Piece", T("A channel and the gap above it are one piece:"), "\\cT{B_s} + \\cT{B_g} = 100 + 40 = \\cT{140}\\ \\text{kHz}"],
          ["Last gap", T("The last channel has no gap above it. Add one gap (orange), so that all the pieces are equal:"), "\\cT{B_T} + \\cT{B_g} = 520 + 40 = \\cT{560}\\ \\text{kHz}"],
          ["Count", T("Count the pieces in this band:"), "N = 560/140 = 4"],
        ], { labelw: 104, gap: 13, frag: false }),
        KEY("N \\le \\dfrac{\\cT{B_T} + \\cT{B_g}}{\\cT{B_s} + \\cT{B_g}}", { tone: "ans" }),
        T("Round down, because a part of a channel is useless."),
      ], [
        plot({ h: 290, x: [0, 11.2], y: [0, 2.1], xaxis: "bottom", xticks: [], yticks: [], yaxisLine: false, grid: false, xlabel: "$f$", pad: { l: 10, r: 40, t: 40, b: 46 },
          curves: range(0, 3, 1).map((i) => band(1 + 2.8 * i, 1, 1)), vlines: [2.8, 5.6, 8.4, 11.2].map((x) => [x, "sd pl-dash"]), spans: [[0, 10.4, 2, 1, "$B_T$"], [0, 2.8, 1.25, 1, "one piece"], [10.4, 11.2, 1.25, 2, ""]], labels: [[11.3, 1.3, "$B_g$", "bl", "c2"]] }),
        T("Four channels with three gaps, and one more gap (orange) at the end: four equal pieces."),
      ]),

      { kind: "visual", part: P4, title: "The number of channels in a licence of 2 MHz",
        blocks: [T("Each channel needs 200 kHz. More channels or wider guard bands make $B_T$ larger. On the website, the sliders change $N$ and $B_g$."), W("fdmBuild", { n: 8, g: 50 }),
          T("Without guard bands, 10 channels fit, but no real filter can separate them.")] },

      example(P4, "Example: the channels of a radio licence", "A company may use <b class='c1'>451.0 to 452.2 MHz</b>. One channel needs <b class='c1'>100 kHz</b>, and a guard band <b class='c1'>20 kHz</b>.", "$N$, and the band of channel 4", [
        ["Variables", T("$B_T = 1200$, $B_s = 100$, $B_g = 20$ (in kHz)")],
        ["Equation", "N \\le \\dfrac{\\cT{B_T + B_g}}{\\cT{B_s + B_g}}"],
        ["Substitute", "N \\le \\dfrac{\\cT{1200 + 20}}{\\cT{100 + 20}} = 10.2 \\;\\Rightarrow\\; N = 10"],
        ["Channel 4", T("3 channels and 3 gaps are below it:"), "\\cT{451.0} + 3 \\times \\cT{0.12} = \\cT{451.36}\\ \\text{MHz}"],
        ["ans", T("10 channels. The band of channel 4 is 451.36 to 451.46 MHz.")],
      ], plot({ h: 300, x: [0, 1240], y: [0, 1.6], xaxis: "bottom", xticks: [[0, "451.0"], [1200, "452.2"]], yticks: [], yaxisLine: false, grid: false, xlabel: "MHz", pad: { l: 40, r: 74, t: 24, b: 42 }, curves: range(0, 9, 1).map((i) => band(50 + 120 * i, 50, i === 3 ? 2 : 1)), labels: [[410, 1.03, "4", "b", "c2"], [50, 1.03, "1", "b", "c1"], [1130, 1.03, "10", "b", "c1"]] }), { gap: 16, show: [[0, 3]] }),

      inClass(3, 1, 2, practice(P4, "Practice: draw how three systems share", "Three radio systems have four users A, B, C and D. (a) Four sensors send at the same time on the same frequency, and each multiplies its bits by its own code. (b) Four repair teams speak on one channel in turn: A, B, C, D, then A again. (c) Four stations send music all day, each on its own frequency. Draw each system in the time-frequency plane. Which method is it, and why?", [
        ["", T("CDMA: the time and the band are the same for all. Only the code is different.")],
        ["", T("TDM: one user at a time, and each one has the whole channel in its turn.")],
        ["", T("FDM: all send at the same time, but each has its own band.")],
      ], ["cdma", "tdm", "fdm"].map((k, i) => DRAW(plane("blank", 104), plane(k, 104), { step: i + 1 })), { labelw: 0, letters: true, rowh: 104, gap: 8 })),

      /* ---------------- 5. TDM, E1 and T1 lines ---------------- */
      divider(P5, W("slotBar", { w: FW, h: 330, T: 8, rows: [0, 1, 2].map((r) => ({ y: 50 + 90 * r, h: 56, slots: range(0, 7, 1).map((k) => [k, 1, U[(k + r * 8) % 4], NAME[(k + r * 8) % 4]]) })) })),

      (() => {
        const m = [(t) => 0.42 * sin(TAU * t / 5.2 + 0.4), (t) => 0.38 * cos(TAU * t / 3.7 + 0.5), (t) => 0.4 * sin(TAU * t / 7 + 2)], at = range(0.5, 8.5, 1), k3 = (i) => i % 3;
        const col = [1, 2, 4], ax = { x: [0, 9] };
        return concept(P5, "The signals take turns", DEF([
          ["1", 0, "Sample in turn", "A fast switch takes one sample of A, then one of B, then one of C. Then it starts again with A."],
          ["2", 0, "Send one after another", "Each sample uses the whole bandwidth of the line, but only for a short time."],
          ["3", 1, "Frame and time slot", "One round of all the signals is a <b>frame</b>. The part of one signal in it is its <b>time slot</b>."],
        ], { rowh: 134, gap: 14 }), [
          mini(140, Object.assign({ y: [-0.5, 2.55], xaxis: "bottom", pad: { l: 10, r: 40, t: 6, b: 8 }, curves: m.map((f, i) => ({ f: (t) => 2 - i + f(t), cls: "s" + col[i] + " pl-thin" })), dots: at.map((t, i) => [t, 2 - k3(i) + m[k3(i)](t), "f" + col[k3(i)] + " s" + col[k3(i)]]), labels: [] }, ax)),
          mini(140, Object.assign({ y: [-0.5, 0.5], pad: { l: 10, r: 40, t: 8, b: 8 }, curves: at.map((t, i) => ({ f: () => m[k3(i)](t), x: [t - 0.36, t + 0.36], n: 2, cls: "s" + col[k3(i)], fill: "f" + col[k3(i)] })) }, ax)),
          bar(140, { T: 9, lw: 10, r: 40, rows: [{ y: 14, h: 58, axis: true, slots: at.map((t, i) => [t - 0.5, 1, col[k3(i)], NAME[k3(i)]]), spans: [[0, 3, "one frame", 1], [6, 7, "slot", 1]] }], labels: [[9.35, 66, "$t$", "bl"]] }),
        ], { top: [T("<b><b>Time-division multiplexing</b> (TDM)</b> sends the signals one after another, in short pieces.")],
          bottom: [T("A piece can be one pulse with the height of the sample, or a group of bits. All the systems of today send bits.")] });
      })(),

      concept(P5, "The numbers of a frame", [
        KEY("\\cT{R_T} = \\underbrace{(\\cH{Nn + b})}_{\\text{bits in one frame}} \\times \\underbrace{\\cT{F}}_{\\text{frames per second}}"),
        DEF([
          ["$N, n$", 2, "$N$ signals, and $n$ bits of each one in a frame", "For example, $n$ is the number of bits of one sample."],
          ["$b$", 2, "Framing bits", "They mark the start of the frame."],
          ["$F$", 1, "Frame rate: a frame lasts $T_f = 1/F$", "With one sample of each signal in a frame, $F$ is the sampling rate $f_s$."],
          ["$R_T$", 1, "Bit rate of the line, in b/s", "One bit lasts $T_b = 1/R_T$. One slot lasts $nT_b$."],
        ], { gap: 8 }),
      ], [
        bar(290, { T: 14.6, rows: [
          { y: 56, h: 60, slots: [[0, 1, "d", "", 0.7], [1, 3, 1, "A"], [4, 3, 2, "B"], [7, 3, 4, "C"], [10, 3, 0, "D"], [13, 1, "d", "", 0.7], [14, 0.6, 1, ""]], spans: [[0, 13, "$T_f$", 1, "b"], [10, 13, "slot", 1]] },
          { y: 186, h: 50, slots: [1, 0, 1, 1, 0, 0, 1, 0].map((v, k) => [1.4 + k * 1.45, 1.45, 1, String(v), v ? 0.45 : 0.12]), spans: [[1.4, 1.4 + 8 * 1.45, "$n = 8$ bits", 2]] },
        ], zoom: [[1, 4, 0, 1.4, 13, 1]] }),
        T("The <b>efficiency</b> is the part of the bits that belongs to the signals:"),
        KEY("\\cR{\\eta} = \\dfrac{\\cH{Nn}}{\\cH{Nn + b}}", { tone: "ans" }),
      ], { bottom: [T("For example, $N = 4$, $n = 8$ and $b = 1$: a frame has $4 \\times 8 + 1 = 33$ bits. With $F = 8000$ frames per second, $R_T = 33 \\times 8000 = 264\\,000$ b/s and $\\eta = 32/33 = 97$%.")] }),

      concept(P5, "How long one frame lasts", [
        FL([
          ["Slot", T("Each signal brings $R_b = 32$ kb/s. Its slot has $n = 8$ bits. The signal needs this time for 8 bits:"), "\\cH{n}/\\cT{R_b} = 8/32\\,000\\ \\text{s} = \\cT{250}\\ \\text{µs}"],
          ["Frame", T("After this time, the next 8 bits of each signal are ready. So a frame lasts $T_f = 250$ µs.")],
          ["Line", T("In this time, the line sends one slot of each of the 3 signals. So it must be 3 times as fast:"), "\\cT{R_T} = 3 \\times 32 = \\cT{96}\\ \\text{kb/s}"],
        ], { labelw: 88, gap: 10, frag: false }),
        KEY("\\cT{T_f} = \\dfrac{\\cH{n}}{\\cT{R_b}}, \\qquad \\cT{R_T} = N\\cT{R_b} \\;\\;\\text{(without framing bits)}", { tone: "ans" }),
        T("$T_f$ does not depend on the number of signals $N$.", { style: { paddingBottom: "4px" } }),
      ], [bar(370, { T: 3.1, lw: 64, r: 26, rows: [
        { y: 24, h: 46, name: "A", c: 1, slots: [[0, 1, 1, "8 bits"], [1, 1, 1, "8 bits", 0.12], [2, 1, 1, "", 0.12]] },
        { y: 84, h: 46, name: "B", c: 2, slots: [[0, 1, 2, "8 bits"], [1, 1, 2, "8 bits", 0.12], [2, 1, 2, "", 0.12]] },
        { y: 144, h: 46, name: "C", c: 4, slots: [[0, 1, 4, "8 bits"], [1, 1, 4, "8 bits", 0.12], [2, 1, 4, "", 0.12]] },
        { y: 252, h: 60, name: "line", axis: true, slots: [0, 1, 2].flatMap((r) => [1, 2, 4].map((c, i) => [r + i / 3, 1 / 3, c, r === 0 ? "" : NAME[i], r === 1 ? 0.3 : 0.12])), spans: [[1, 2, "$T_f$", 1]] },
      ], zoom: [[0, 1, 2, 1, 2, 3]], labels: [[3.1, 306, "$t$", "bl"]] }),
        T("The 8 bits of A, B and C arrive in one frame time. The line sends them in the next one.", { style: { paddingBottom: "4px" } })]),

      example(P5, "Example: six remote terminals on one line", "<b>Six</b> remote terminal units send <b class='c1'>19.2 kb/s</b> each. One frame has <b class='c2'>one byte</b> of each unit, and no framing bits.", "$R_T$, and the time of a frame, a slot, a bit", [
        ["Variables", T("$N = 6$, $R_b = 19\\,200$ b/s, $n = 8$ bits, $b = 0$")],
        ["Equation", "\\cT{R_T} = N\\cT{R_b}, \\qquad \\cT{T_f} = \\dfrac{\\cH{n}}{\\cT{R_b}}, \\qquad \\cT{T_b} = \\dfrac{1}{\\cT{R_T}}"],
        ["Line", "\\cT{R_T} = 6 \\times \\cT{19.2} = \\cT{115.2}\\ \\text{kb/s}"],
        ["Frame", "\\cT{T_f} = \\dfrac{\\cH{8}}{\\cT{19\\,200}} = \\cT{417}\\ \\text{µs}"],
        ["Slot, bit", "\\dfrac{\\cT{417}}{6} = \\cT{69.4}\\ \\text{µs}, \\qquad \\cT{T_b} = \\dfrac{1}{\\cT{115\\,200}} = \\cT{8.68}\\ \\text{µs}"],
        ["ans", T("115.2 kb/s. A frame lasts 417 µs, a slot 69.4 µs, a bit 8.68 µs.")],
      ], bar(260, { T: 7, rows: [
        { y: 60, h: 60, slots: range(1, 6, 1).map((k) => [k - 1, 1, 1, String(k), k % 2 ? 0.35 : 0.15]).concat([[6, 1, 1, "1", 0.35]]), spans: [[0, 6, "417 µs", 1, "b"], [2, 3, "69.4 µs", 1]] },
      ] }), { labelw: 112, gap: 10, show: [[0, 4]] }),

      (() => {
        const bits = [1, 1, 0, 0, 1, 0, 1, 1, 0, 0, 0, 0, 0, 1, 1, 1], col = (k) => (k < 3 || k > 14 ? "d" : [1, 2, 4][floor((k - 3) / 4)]);
        return concept(P5, "The receiver must find the start of the frame", [
          DEF([
            ["1", 3, "The right start", "Each receiver gets its own 4 bits: 5, 8 and 3."],
            ["2", 2, "One bit too late", "All the values are wrong: 11, 0 and 7."],
            ["3", 0, "The framing pattern", "Every frame starts with the same known bits, here 1 1 0. The receiver looks for them."],
          ], { gap: 12 }),
          T("Data can look like the pattern: 3 given bits appear by chance in 1 of $2^3 = 8$ places. So the receiver checks the same place in several frames."),
          T("Transmitter and receiver need the same bit clock and the same start. This is <b>synchronization</b>. Without it, TDM does not work."),
        ], bar(420, { T: 16, rows: [
          { y: 46, h: 52, slots: bits.map((v, k) => [k, 1, col(k), String(v), k < 3 || k > 14 ? 0.55 : 0.2]) },
          { y: 180, h: 52, slots: [[3, 4, 1, "5"], [7, 4, 2, "8"], [11, 4, 4, "3"]] },
          { y: 314, h: 52, slots: [[4, 4, 5, "11"], [8, 4, 5, "0"], [12, 4, 5, "7"]] },
        ], labels: [[0, 24, "bits on the line", "l"], [9, 160, "right start", "c", "c3"], [10, 294, "one bit too late", "c", "c5"]], vlines: [[3, 40, 232], [4, 40, 366]] }));
      })(),

      concept(P5, "Fixed slots, or slots only for data", DEF([
        ["1", 1, "Synchronous TDM: fixed slots", "Strength: the delay is always the same, and no address is needed.<br>Limit: an empty slot (dashed) is lost."],
        ["2", 2, "Statistical TDM: a slot only for data", "Strength: many users can share a slow line.<br>Limit: each slot needs an address (dark). Data wait in a buffer when many users send at once."],
      ], { rowh: 178, gap: 14 }), [
        bar(182, { T: 12, rows: [{ y: 50, h: 56, axis: true, slots: [0, -1, 2, -1, 0, 1, -1, -1, -1, 1, -1, 3].map((u, k) => (u < 0 ? [k, 1, "n", ""] : [k, 1, U[u], NAME[u]])), spans: [[0, 4, "frame", 1]] }] }),
        bar(182, { T: 12, rows: [{ y: 50, h: 56, axis: true, slots: [0, 2, 0, 1, 1, 3].flatMap((u, k) => [[1.42 * k, 0.42, 0, "", 0.85], [1.42 * k + 0.42, 1, U[u], NAME[u]]]) }], labels: [[10.3, 78, "free", "c", "dim"]] }),
      ], { top: [T("A computer or a meter is silent most of the time. Here, four users send only six pieces of data.")],
        bottom: [T("Choose synchronous TDM for speech and for protection signals, because their delay must be constant. Choose statistical TDM for computer data. Ethernet and the internet work in this way.")] }),

      concept(P5, "E1: thirty telephone calls on one line", [
        FL([
          ["Voice", T("Speech up to 3.4 kHz is sampled at 8 kSa/s with 8 bits. One call needs $8000 \\times 8 = 64$ kb/s.")],
          ["Frame", T("Each frame has one sample of each signal, so it lasts 1/8000 s = 125 µs.")],
          ["Slots", T("A frame has 32 slots of 8 bits: $32 \\times 8 = 256$ bits.")],
          ["Rate", T("256 bits, 8000 times per second:")],
        ], { labelw: 96, gap: 12, frag: false }),
        KEY("\\cT{R_T} = \\cH{32 \\times 8} \\times \\cT{8000} = \\cR{2.048}\\ \\text{Mb/s}", { tone: "ans" }),
        T("Thailand, Europe and most other countries use E1. A slot can also carry data with 64 kb/s, for example from a protection relay."),
      ], [
        e1Grid(216, (k) => [k === 0 ? 2 : k === 16 ? 4 : 1, k === 0 || k === 16 ? 0.5 : 0.15]),
        T("<b class='c2'>Slot 0: framing.</b> A fixed pattern marks the start of the frame."),
        T("<b class='c4'>Slot 16: signalling.</b> It says who calls and when a call ends."),
        T("<b class='c1'>The other 30 slots</b> carry calls or data."),
      ]),

      { kind: "concept", part: P5, title: "E1 and T1 side by side",
        blocks: [
          W("slotBar", { w: 1120, h: 152, T: 257, lw: 50, rows: [
            { y: 34, h: 44, name: "E1", slots: range(0, 31, 1).map((k) => [8 * k, 8, k === 0 ? 2 : k === 16 ? 4 : 1, k === 0 || k === 16 ? "" : "", k === 0 || k === 16 ? 0.6 : k % 2 ? 0.15 : 0.32]) },
            { y: 98, h: 44, name: "T1", slots: [[0, 1.8, 2, "", 0.9]].concat(range(0, 23, 1).map((k) => [1.8 + (254.2 / 24) * k, 254.2 / 24, 1, "", k % 2 ? 0.15 : 0.32])) },
          ], labels: [[256, 16, "125 µs", "r", "c1"], [4, 16, "framing", "l", "c2"], [132, 16, "signalling", "c", "c4"]] }),
          TB(["", "E1", "T1"], [
            ["Bits in one frame", "$32 \\times 8 = 256$", "$24 \\times 8 + 1 = 193$"],
            ["Bit rate (8000 frames/s)", "$256 \\times 8000 = 2.048$ Mb/s", "$193 \\times 8000 = 1.544$ Mb/s"],
            ["Time of one bit, $1/R_T$", "0.488 µs", "0.648 µs"],
            ["Calls of 64 kb/s", "30", "24"],
            ["Efficiency", "$30 \\times 64/2048 = 93.75\\%$", "$24 \\times 64/1544 = 99.5\\%$"],
            ["Used in", "Thailand, Europe", "North America, Japan"],
          ], { full: true, widths: [360, 380, 380] }),
          T("T1 has almost no overhead, but E1 has its own slot for the signalling. Both frames last 125 µs, because both systems sample speech at 8 kSa/s."),
        ] },

      example(P5, "Example: one E1 line between two substations", "An E1 line carries <b>3 data channels</b> of 64 kb/s for protection and control, <b>6 calls</b>, <b>3 meters</b> of 19.2 kb/s and a <b>camera</b> of 512 kb/s.", "the slots that stay free", [
        ["Equation", "\\text{slots} = \\dfrac{\\cT{\\text{bit rate}}}{\\cT{64\\ \\text{kb/s}}} \\;\\;\\text{(rounded up)}"],
        ["Data", T("3 channels of 64 kb/s: 3 slots")],
        ["Calls", T("6 calls of 64 kb/s: 6 slots")],
        ["Meters", T("$3 \\times 19.2 = 57.6$ kb/s: together 1 slot")],
        ["Camera", T("$512/64 = 8$ slots")],
        ["Sum", T("$3 + 6 + 1 + 8 = 18$ of the 30 slots")],
        ["ans", T("12 slots are free: $12 \\times 64 = 768$ kb/s")],
      ], [
        e1Grid(236, (k) => { const j = k > 16 ? k - 1 : k; return k === 0 || k === 16 ? ["d", 0.6] : j <= 3 ? [2, 0.4] : j <= 9 ? [1, 0.3] : j === 10 ? [3, 0.4] : j <= 18 ? [4, 0.35] : ["n"]; }),
        T("<b class='c2'>Data</b>, <b class='c1'>calls</b>, <b class='c3'>meters</b>, <b class='c4'>camera</b>. Dashed: free. Grey: framing and signalling"),
      ], { labelw: 110, gap: 10, show: [[0, 7], [1, 7]] }),

      QUICK(P5, "FDM and TDM", [
        ["12 channels of 4 kHz have guard bands of 0.5 kHz between them. Find the total bandwidth.", T("12 channels have $12 - 1 = 11$ guard bands."), "\\cT{B_T} = 12 \\times 4 + 11 \\times 0.5", "= 48 + 5.5 = \\cT{53.5}\\ \\text{kHz}"],
        ["A band has 100 kHz. One channel needs 8 kHz, and a guard band 2 kHz. How many channels fit?", "N \\le \\dfrac{\\cT{B_T} + \\cT{B_g}}{\\cT{B_s} + \\cT{B_g}} = \\dfrac{100 + 2}{8 + 2} = 10.2", T("10 channels")],
        ["TDM joins 6 signals of 32 kb/s, without framing bits. Find the total bit rate.", "\\cT{R_T} = 6 \\times 32 = \\cT{192}\\ \\text{kb/s}"],
        ["One frame has one byte of each of these 6 signals. How long does it last?", "6 \\times 8 = 48\\ \\text{bits}", "\\cT{T_f} = \\dfrac{48}{192\\,000} = 0.00025\\ \\text{s} = \\cT{0.25}\\ \\text{ms}"],
      ]),

      inClass(3, 2, 2, practice(P5, "Practice: the E1 lines between two offices", "Two offices of a power company need 52 calls at the same time, a video link of 512 kb/s, and ten data channels of 19.2 kb/s. Several whole data channels may share one slot. Each call needs one slot of 64 kb/s. How many E1 lines with 30 free slots does the company need, and how many slots stay free for later?", [
        ["Video", "\\cT{512}/\\cT{64} = 8\\ \\text{slots}"],
        ["Data", "\\cT{64}/\\cT{19.2} = 3.3\\text{: three in one slot, so 4 slots}"],
        ["Sum", "52 + 8 + 4 = 64\\ \\text{slots}"],
        ["Lines", "\\dfrac{64}{30} = 2.1 \\;\\Rightarrow\\; \\cR{3}\\ \\text{lines}"],
        ["Free", "3 \\times 30 - 64 = 90 - 64 = 26\\ \\text{slots}"],
        ["ans", T("3 lines, and 26 slots stay free")],
      ], W("muxSys", { w: FW, h: 270, lw: 90, in: ["calls", "video", "data"], out: ["", "", ""], mode: "slots", mid: "E1" }), { labelw: 112, gap: 14 })),

      /* ---------------- 6. WDM, CDMA and OFDM ---------------- */
      divider(P6, W("muxSys", { w: FW, h: 340, lw: 44, rw: 44, in: ["$\\lambda_1$", "$\\lambda_2$", "$\\lambda_3$", "$\\lambda_4$"], out: ["$\\lambda_1$", "$\\lambda_2$", "$\\lambda_3$", "$\\lambda_4$"], box: ["", ""] })),

      concept(P6, "Several lasers in one fibre", [
        DEF([
          ["1", 0, "One laser for each signal", "Each laser has its own wavelength $\\lambda$: its own colour of light."],
          ["2", 0, "Optical multiplexer", "It guides all the light into one fibre."],
          ["3", 0, "Optical filters", "They separate the wavelengths. A photodiode for each one turns the light into a current."],
        ], { gap: 14 }),
        KEY("\\cT{f} = \\dfrac{c}{\\cT{\\lambda}} = \\dfrac{3 \\times 10^8}{1550 \\times 10^{-9}} = \\cT{193.5 \\times 10^{12}}\\ \\text{Hz} = \\cT{193.5}\\ \\text{THz}"),
        T("$c$ is the speed of light. <b>Wavelength-division multiplexing</b> (WDM) is FDM for light. Near 1550 nm (infrared), a fibre has its smallest loss."),
      ], [
        W("muxSys", { w: FW, h: 310, lw: 78, rw: 78, in: ["193.1", "193.2", "193.3", "193.4"], out: ["193.1", "193.2", "193.3", "193.4"], mid: "one fibre" }),
        T("Four lasers with their frequencies in THz. The spacing is 0.1 THz = 100 GHz, or 1/1935 of 193.5 THz. The wavelength differs by the same part: $1550/1935 = 0.80$ nm."),
      ]),

      { kind: "concept", part: P6, title: "Dense or coarse WDM",
        blocks: [TB(["", "Dense WDM (DWDM)", "Coarse WDM (CWDM)"], [
          ["Spacing", "0.8 nm (100 GHz) or 0.4 nm (50 GHz)", "20 nm"],
          ["Channels", "about 40 to 90 in one fibre", "at most 18 in one fibre"],
          ["Lasers", "exact, with temperature control", "simple, without cooling"],
          ["Distance", "long, with optical amplifiers", "up to about 80 km, without amplifiers"],
          ["Cost", "higher for each channel", "lower for each channel"],
          ["Use", "links between cities, sea cables", "networks of a city or of one company"],
        ], { full: true, widths: [140, 490, 490] }),
          T("A laser drifts when its temperature changes. With 20 nm between the channels, a drift of a few nanometres does not matter. With 0.8 nm, it is an error."),
          T("Choose CWDM for a short link with few channels, because it is cheap. Choose DWDM for a long link or for many channels.")] },

      (() => {
        const c = [1, -1, 1, 1, -1, 1, -1, -1], d = [1, -1], ax = { x: [0, 16], y: [-1.35, 1.35] }, m = { vlines: [[8, "sd pl-dash pl-thin"]] };
        return concept(P6, "Each bit becomes many chips", [
          DEF([
            ["1", 1, "Data: $R_b$ bits per second", "A bit is +1 or −1 during the whole bit time."],
            ["2", 4, "Code: $L$ chips for each bit", "A chip is +1 or −1. Each user has a different code. Here, $L = 8$."],
            ["3", 2, "Data × code", "This signal goes to the channel. The bit −1 turns the whole code upside down."],
          ], { rowh: 114, gap: 14 }),
          T("The signal changes $L$ times faster and needs $L$ times the bandwidth. This is <b>direct-sequence spread spectrum</b> (DSSS). In a circuit, +1 is the bit 0 and −1 is the bit 1: an XOR gate (exclusive OR) does the multiplication."),
        ], [
          mini(118, Object.assign({ curves: [steps(d.flatMap((b) => Array(8).fill(b)), "s1")] }, ax, m)),
          mini(122, Object.assign({ curves: [steps(c.concat(c), "s4")] }, ax, m)),
          mini(122, Object.assign({ curves: [steps(spread(d, c), "s2")] }, ax, m)),
          T("$R_c$ is the <b>chip rate</b>:"),
          KEY("\\cT{R_c} = L\\,\\cT{R_b}"),
        ]);
      })(),

      concept(P6, "Orthogonal codes", [
        TB(["Code", "Chip 1", "Chip 2", "Chip 3", "Chip 4"], [["$w_1$", "+1", "+1", "+1", "+1"], ["$w_2$", "+1", "−1", "+1", "−1"], ["$w_3$", "+1", "+1", "−1", "−1"], ["$w_4$", "+1", "−1", "−1", "+1"]], { full: true, center: [1, 2, 3, 4] }),
        T("Multiply two codes chip by chip, and add the products:"),
        M(["w_2 \\text{ with } w_3\\text{:} \\quad 1 - 1 - 1 + 1 = \\cR{0}", "w_2 \\text{ with } w_2\\text{:} \\quad 1 + 1 + 1 + 1 = \\cR{4}"]),
        KEY("\\textstyle\\sum w_i\\,w_j = \\cR{0} \\;\\;\\text{for two different codes}, \\qquad \\sum w_i\\,w_i = \\cR{L}", { tone: "ans" }),
        T("Codes with the sum 0 are <b>orthogonal</b>. With 4 chips, there are 4 of them, for 4 users: the <b>Walsh codes</b>."),
      ], [w1, w2, w3, w4].map((c, i) => mini(116, { x: [0, 4], y: [-1.4, 1.4], pad: { l: 52, r: 40, t: 10, b: 8 }, curves: [steps(c, "s4", { fill: "f4" })], labels: [[-0.13, 0, "$w_" + (i + 1) + "$", "r", "c4"]] }))),

      (() => {
        const dA = [1, -1, 1], dB = [-1, -1, 1], a = spread(dA, w2), b = spread(dB, w3), s = add(a, b), p = s.map((v, k) => v * w2[k % 4]), ax = { x: [0, 12], y: [-2.5, 2.5], pad: { l: 10, r: 40, t: 8, b: 8 }, vlines: [[4, "sd pl-dash pl-thin"], [8, "sd pl-dash pl-thin"]] };
        return concept(P6, "Two users on one channel", DEF([
          ["A", 1, "User A sends +1, −1, +1 with $w_2$", "Each bit is four chips of 1 V."],
          ["B", 2, "User B sends −1, −1, +1 with $w_3$", "At the same time, and in the same band"],
          ["$s$", 0, "The channel carries the sum $s$", "Nobody can read the bits of A or B directly."],
          ["$\\times$", 3, "Receiver A: multiply $s$ by $w_2$", "The average over each bit (dashed) is +1, −1, +1: the bits of A. The part of B has the average 0."],
        ], { rowh: 121, gap: 10 }), [
          mini(123, Object.assign({ curves: [steps(a, "s1")] }, ax)), mini(123, Object.assign({ curves: [steps(b, "s2")] }, ax)), mini(123, Object.assign({ curves: [steps(s, "s0")] }, ax)),
          mini(123, Object.assign({ curves: [steps(p, "sd"), steps(dA.flatMap((v) => [v, v, v, v]), "s3 pl-dash")] }, ax)),
        ]);
      })(),

      two("example", P6, "Example: read the bits of two users", FL([
        ["Sum", T("The channel adds the chips of A and B. In chip 1: $1 - 1 = 0$. In chip 2: $-1 - 1 = -2$."), "s = (0,\\; -2,\\; +2,\\; 0)"],
        ["Receiver A", T("Multiply $s$ by $w_2$ chip by chip, add, and divide by the 4 chips:"), "(0 + 2 + 2 + 0)/4 = 4/4 = \\cR{+1}"],
        ["Receiver B", T("The same $s$, multiplied by $w_3$:"), "(0 - 2 - 2 + 0)/4 = -4/4 = \\cR{-1}"],
        ["ans", T("Receiver A reads +1, and receiver B reads −1. Both bits are right.")],
      ], { labelw: 128, gap: 18 }), [
        TB(["Chip", "1", "2", "3", "4"], [
          ["A: $+w_2$", "+1", "−1", "+1", "−1"],
          ["B: $-w_3$", "−1", "−1", "+1", "+1"],
          ["<b>Sum $s$</b>", "<b>0</b>", "<b>−2</b>", "<b>+2</b>", "<b>0</b>"],
          ["$s \\times w_2$", "0", "+2", "+2", "0"],
          ["$s \\times w_3$", "0", "−2", "−2", "0"],
        ], { full: true, center: [1, 2, 3, 4] }),
        T("$w_2$ and $w_3$ are orthogonal: their products have the sum 0. So the part of B disappears in receiver A, and the part of A in receiver B."),
      ], { top: [PB("A sends the bit <b>+1</b> with the code $w_2 = (+1, -1, +1, -1)$. At the same time, B sends <b>−1</b> with $w_3 = (+1, +1, -1, -1)$.", "the bit in each receiver")] }),

      (() => {
        const ax = { x: [0, 4], y: [-1.5, 2.6], pad: { l: 10, r: 40, t: 8, b: 8 } };
        return concept(P6, "The codes must start at the same chip", [
          T("The bit is +1, and the code is $(+1, -1, +1, -1)$. The signal arrives one chip late."),
          FL([
            ["Signal", T("In the time of one bit:"), "\\cS{-1, \\;+1, \\;-1, \\;+1}"],
            ["Code", T("The receiver has not noticed the delay:"), "+1, \\;-1, \\;+1, \\;-1"],
            ["Product", T("Chip by chip:"), "-1, \\;-1, \\;-1, \\;-1"],
            ["Average", "(-1 - 1 - 1 - 1)/4 = \\cR{-1}, \\;\\; \\text{but the bit was } +1"],
          ], { labelw: 100, gap: 8, frag: false }),
          T("So the receiver must find the start of the code. This is its most difficult task: it tries many positions."),
          T("Users that cannot start together have <b>pseudorandom noise codes</b> (PN codes). The average of the product of two such codes is small, but not exactly 0.", { style: { paddingBottom: "4px" } }),
        ], [
          mini(150, Object.assign({ curves: [steps([-1, 1, -1, 1], "s4")], labels: [[0.05, 2.7, "signal, one chip late", "tl", "c4"]] }, ax)),
          mini(150, Object.assign({ curves: [steps(w2, "s0")], labels: [[0.05, 2.7, "code in the receiver", "tl"]] }, ax)),
          mini(150, Object.assign({ curves: [{ f: () => -1, n: 2, cls: "s3", fill: "f3" }], labels: [[0.05, 2.7, "product", "tl", "c3"]] }, ax)),
        ]);
      })(),

      (() => {
        const br = (a, v, k) => ({ f: () => v, x: [a, a + 0.6], n: 2, cls: "s" + k, fill: "f" + k });
        return concept(P6, "All users must arrive with similar power", [
          T("Two phones send to one base station with PN codes of $L = 64$ chips per bit. One is far away, one is near."),
          FL([
            ["Rest", T("For the receiver of the far phone, the near phone is a disturbance. The code spreads it over $L$ times the band. So behind the filter, only $1/L$ of its power is left.")],
            ["Problem", T("The far phone arrives with 1 nW, the near phone with 100 nW:"), "\\cH{100}/64 = \\cH{1.6}\\ \\text{nW} > \\cT{1}\\ \\text{nW}", T("The rest is stronger than the far phone. Its bits are lost.")],
            ["Control", T("The base station tells the near phone to send 100 times less. Then both arrive with 1 nW:"), "\\cH{1}/64 = \\cH{0.016}\\ \\text{nW}"],
          ], { labelw: 100, gap: 8, frag: false }),
          T("This is <b>power control</b>. It never stops, because the phones move."),
        ], plot({ h: 380, x: [0, 4], y: [0, 2.1], xaxis: "bottom", xticks: [[1, "no control"], [3, "with control"]], yticks: [[1, "1"], [1.6, "1.6"]], grid: false, ylabel: "behind the filter (nW)", pad: { l: 48, r: 24, t: 40, b: 42 }, curves: [br(0.35, 1, 1), br(1.05, 1.5625, 2), br(2.35, 1, 1), br(3.05, 0.0156, 2)], labels: [[0.65, 1.03, "far", "b", "c1"], [1.35, 1.6, "near", "b", "c2"], [2.65, 1.03, "far", "b", "c1"], [3.35, 0.05, "near", "b", "c2"]] }));
      })(),

      concept(P6, "Two kinds of spread spectrum", DEF([
        ["1", 1, "Direct-sequence spread spectrum (DSSS)", "Each bit is multiplied by a code.<br>Strength: signals below the noise can be received.<br>Limit: the receiver must find the start of the code.<br>Uses: GPS, 3G mobile phones"],
        ["2", 2, "Frequency-hopping spread spectrum (FHSS)", "The carrier jumps to another frequency many times per second. The code gives the order.<br>Strength: only a few hops meet a disturbance.<br>Limit: some data are lost and must be sent again.<br>Use: Bluetooth, 1600 hops per second"],
      ], { rowh: 212, gap: 14 }), [plane("cdma", 212), plane("hop", 212)],
        { bottom: [T("Choose DSSS for very weak signals. Choose FHSS for simple, cheap radios among many others.")] }),

      concept(P6, "Echoes disturb fast symbols", DEF([
        ["1", 2, "One fast carrier: 4 million symbols/s", "A symbol lasts 0.25 µs. The echo comes 0.5 µs later and falls on a different symbol (dashed line). The symbols mix: the receiver makes errors."],
        ["8", 1, "Eight slow carriers, the same bit rate", "Each one sends only 0.5 million symbols/s, so a symbol lasts 2 µs. The echo disturbs only the first quarter of it."],
      ], { rowh: 164, gap: 14 }), [
        bar(166, { T: 4.4, lw: 74, r: 14, rows: [
          { y: 12, h: 46, name: "direct", slots: range(0, 15, 1).map((k) => [k * 0.25, 0.25, 2, "", k % 2 ? 0.15 : 0.45]) },
          { y: 88, h: 46, name: "echo", slots: range(0, 13, 1).map((k) => [0.5 + k * 0.25, 0.25, 2, "", k % 2 ? 0.15 : 0.45]) },
        ], zoom: [[0, 0.25, 0, 0.5, 0.75, 1]], vlines: [[2, 4, 142]] }),
        bar(166, { T: 4.4, lw: 74, r: 14, rows: [
          { y: 12, h: 46, name: "direct", slots: [[0, 2, 1, "1", 0.45], [2, 2, 1, "2", 0.15]] },
          { y: 88, h: 46, name: "echo", slots: [[0.5, 2, 1, "1", 0.45], [2.5, 1.5, 1, "2", 0.15]] },
        ], vlines: [[2, 4, 142], [2.5, 4, 142]] }),
      ], { top: [T("A radio wave takes several paths. The longer paths bring late copies: <b>echoes</b>. A <b>symbol</b> is the part of a signal that carries one bit or one group of bits.")],
        bottom: [T("<b>OFDM</b> divides one fast stream of bits into many slow streams, and sends all of them at the same time. Each slow stream has its own carrier, a <b>subcarrier</b>.")] }),

      concept(P6, "Why the subcarriers may overlap", [
        FL([
          ["Cycles", T("$T_u$ is the time of one symbol. In it, the subcarriers make 1, 2, 3 or more whole cycles. Then the product of two different ones has the average 0: they are orthogonal, like two codes.")],
          ["Spacing", T("One more cycle in the time $T_u$ is $1/T_u$ more hertz. In Wi-Fi, $T_u$ is 3.2 µs:"), "\\cT{\\Delta f} = \\dfrac{1}{\\cT{T_u}} = \\dfrac{1}{3.2\\ \\text{µs}} = \\cT{312.5}\\ \\text{kHz}"],
          ["Band", T("64 subcarriers need 64 times the spacing:"), "\\cT{B} = 64 \\times 312.5\\ \\text{kHz} = \\cT{20}\\ \\text{MHz}"],
        ], { labelw: 96, gap: 14, frag: false }),
        T("The spectra overlap, but no guard bands are needed between them. In the receiver, an FFT (fast Fourier transform) separates all the subcarriers at once."),
      ], [
        mini(186, { x: [0, 1], y: [-1.3, 2], pad: { l: 10, r: 40, t: 18, b: 10 }, curves: [1, 2, 3].map((k, i) => ({ f: (t) => sin(TAU * k * t), cls: "s" + U[i], n: 900 })), spans: [[0, 1, 1.4, 0, "$T_u$"]] }),
        plot({ h: 240, x: [-0.9, 4.9], y: [-0.3, 1.2], xticks: [[1, "$f_1$"], [2, "$f_2$"], [3, "$f_3$"]], yticks: [], yaxisLine: false, grid: false, xlabel: "$f$", pad: { l: 10, r: 40, t: 12, b: 42 }, curves: [1, 2, 3].map((k, i) => ({ f: (x) => sinc(x - k), cls: "s" + U[i], n: 900 })), vlines: [[2, "sd pl-dash"]], dots: [[2, 1, "f2 s2"], [2, 0, "fb s0"]] }),
        T("A pulse of the length $T_u$ has a zero at $1/T_u$ and at every multiple of it. This is the spacing, so at $f_2$ the other spectra are 0."),
      ]),

      concept(P6, "The cyclic prefix", [
        DEF([
          ["1", 2, "Copy the end to the front", "The last part of each symbol is also sent before the symbol. This copy is the <b>cyclic prefix</b>."],
          ["2", 0, "The echo of the old symbol (grey)", "It ends inside the prefix, if the prefix is longer than the delay."],
          ["3", 3, "Read only during $T_u$", "Here the signal and its echo both have whole cycles. So the subcarriers are still orthogonal."],
        ], { gap: 10 }),
        T("The prefix carries no new data. In Wi-Fi, $T_u$ is 3.2 µs and the prefix 0.8 µs. So each symbol takes $3.2 + 0.8 = 4$ µs, and $0.8/4 = 20$% of the time is lost."),
      ], [
        bar(400, { T: 4.9, lw: 74, r: 8, rows: [
          { y: 84, h: 62, name: "direct", slots: [[0, 0.8, 2, "", 0.5], [0.8, 2.4, 1, "symbol", 0.25], [3.2, 0.8, 2, "", 0.5]], spans: [[0, 0.8, "$T_{\\text{cp}}$", 2]] },
          { y: 226, h: 62, name: "echo", slots: [[0, 0.5, "d", "", 0.35], [0.5, 0.8, 2, "", 0.5], [1.3, 2.4, 1, "symbol", 0.25], [3.7, 0.8, 2, "", 0.5]], spans: [[0.8, 4, "$T_u$: read here", 3]] },
        ], vlines: [[0.8, 80, 300], [4, 80, 300]], labels: [[0.4, 30, "copy", "c", "c2"], [3.6, 30, "end", "c", "c2"]], arrows: [[3.6, 56, 0.4, 56]] }),
      ]),

      concept(P6, "Strengths and limits of OFDM", DEF([
        ["+", 3, "Echoes and narrow disturbances", "The prefix removes the echoes. A narrow disturbance (red) hits only a few subcarriers. The others still carry data."],
        ["−", 2, "High peaks", "Sometimes the peaks of all subcarriers meet, and the voltage is very high for a moment. So the amplifier must be large, and it wastes power."],
        ["−", 1, "Exact frequencies", "A wrong oscillator or a fast car moves the spectra. Then the other subcarriers are not 0 at the reading point, and they disturb."],
      ], { rowh: 148, gap: 14 }), (() => {
        const K = 8, sum = (t) => { let v = 0; for (let k = 1; k <= K; k++) v += cos(TAU * k * (t - 0.5)); return v; };
        return [
          spec(152, { x: [0, 12], y: [0, 1.35], curves: range(1, 11, 1).map((k) => ({ f: () => 1, x: [k - 0.32, k + 0.32], n: 2, cls: "s" + (k === 7 || k === 8 ? "5" : "1"), fill: "f" + (k === 7 || k === 8 ? "5" : "1") })) }),
          mini(152, { x: [0, 1], y: [-3.4, 9], pad: { l: 10, r: 40, t: 10, b: 8 }, curves: [{ f: sum, cls: "s2", n: 1600 }], labels: [[0.54, 8, "all peaks meet", "l", "c2"]] }),
          spec(152, { x: [0.2, 5.8], y: [-0.3, 1.2], xaxis: "zero", yaxisLine: false, curves: [1, 2, 3, 4, 5].map((k) => ({ f: (x) => sinc(x - k), n: 900, cls: k === 3 ? "s2" : "s1 pl-thin" })), vlines: [[3.2, "s5 pl-dash"]] }),
        ];
      })()),

      { kind: "concept", part: P6, title: "Five methods compared",
        blocks: [TB(["", "Strength", "Limit", "Typical use"], [
          ["FDM", "simple, no common clock, also for analog signals", "guard bands, and one filter for each channel", "radio, cable TV, power line carrier"],
          ["TDM", "one circuit for all signals, no crosstalk", "needs synchronization, and empty slots are lost", "E1, T1, 2G phones"],
          ["WDM", "the largest bit rate in one fibre", "exact lasers and optical filters", "links between cities"],
          ["CDMA", "resists disturbances, no timetable for the users", "needs the start of the code, and similar powers", "GPS, 3G phones"],
          ["OFDM", "resists echoes, no guard bands inside", "high peaks, exact frequencies", "Wi-Fi, 4G, 5G, smart meters"],
        ], { full: true, widths: [110, 350, 360, 300] }),
          T("Choose FDM for a few analog or independent signals. Choose TDM for digital signals with a constant bit rate. Choose WDM when a fibre is full. Choose CDMA for weak signals among disturbances, and OFDM for fast data on a channel with echoes.")] },

      concept(P6, "From 1G to 5G", DEF([
        ["1G", 0, "FDMA, in the 1980s", "Each analog call has its own FM channel, for example with 30 kHz."],
        ["2G", 0, "FDMA and TDMA, in the 1990s", "Each carrier of 200 kHz has 8 time slots for 8 digital calls: 25 kHz for each call."],
        ["3G", 0, "CDMA", "All users share 5 MHz. Each one has its own code with 3.84 million chips per second."],
        ["5G", 0, "OFDMA, in 4G and 5G", "Each user gets many subcarriers for a short time, and more of them when much data wait."],
      ], { rowh: 116, gap: 10 }), ["fdm", "gsm", "cdma", "ofdma"].map((k) => plane(k, 118)),
        { top: [T("Mobile phones have used all the methods. G means generation, and MA means multiple access.")] }),

      solved(P6, "Example: the links of a power station", "A power station sends 8 calls of 64 kb/s, 4 control channels of 19.2 kb/s, 2 cameras of 2 Mb/s and a protection signal of 64 kb/s to the control centre. Possible links: a power line carrier with 4 kHz, a radio link with one E1 line, and a fibre with 155.52 Mb/s. Which link do you choose? What can you do when it breaks?", [
        ["Needed", T("$8 \\times 64 = 512$, $4 \\times 19.2 = 76.8$, $2 \\times 2000 = 4000$:"), "\\cT{512 + 76.8 + 4000 + 64} = \\cT{4653}\\ \\text{kb/s}"],
        ["Compare", T("Power line: 4 kHz is enough for one call only.<br>E1: $30 \\times 64 = 1920$ kb/s is too little.<br>Fibre: 155 520 kb/s is enough.")],
        ["Break", T("Without the cameras: $4653 - 4000 = 653$ kb/s. The E1 line can carry this.")],
        ["ans", T("The fibre. When it breaks, all signals but the cameras use the E1 line.")],
      ], W("muxSys", { w: FW, h: 300, lw: 104, in: ["calls", "control", "cameras", "protection"], out: ["", "", "", ""], mid: "which link?" }), { labelw: 110, gap: 14 }),

      inClass(4, 1, 2, practice(P6, "Practice: what do the four sensors send?", "Four wireless sensors send in the same band at the same time. Their codes are $w_1 = (+1, +1, +1, +1)$, $w_2 = (+1, -1, +1, -1)$, $w_3 = (+1, +1, -1, -1)$ and $w_4 = (+1, -1, -1, +1)$. Each sensor sends +1 V, −1 V or nothing. A receiver measures −1, 3, 1 and 1 V for the four chips. What does each sensor send? How large can the sum be when all four send?", [
        ["Equation", "\\text{bit} = \\tfrac{1}{4}\\textstyle\\sum s\\,w_i"],
        ["Code 1", "(-1 + 3 + 1 + 1)/4 = \\cR{+1}"],
        ["Code 2", "(-1 - 3 + 1 - 1)/4 = \\cR{-1}"],
        ["Code 3", "(-1 + 3 - 1 - 1)/4 = \\cR{0}"],
        ["Code 4", "(-1 - 3 - 1 + 1)/4 = \\cR{-1}"],
        ["ans", T("+1, −1, nothing, −1. In chip 1, all the codes are +1: the sum can be 4 V.")],
      ], plot({ h: 270, x: [0, 4], y: [-2, 4], xticks: [], yticks: [[-1, "−1"], [1, "1"], [3, "3"]], xlabel: "$t$", ylabel: "$s$ (V)", pad: { l: 48, r: 50, t: 34, b: 10 }, curves: [steps([-1, 3, 1, 1], "s0", { fill: "fd" })] }), { labelw: 108, gap: 8 })),

      inClass(4, 2, 2, practice(P6, "Practice: choose a method for four systems", "Choose FDM, TDM, WDM, CDMA or OFDM, and give two reasons each time. (a) A radio link with one carrier brings 20 digital calls and a protection signal to a dam. (b) All the fibres between two cities are full. (c) Fast data must cross a hall with many metal walls. (d) Many small sensors send short messages without a timetable, near a strong transmitter.", [
        ["", T("TDM: one stream of bits needs only one carrier, and the delay is constant.")],
        ["", T("WDM: no new cable is needed, and each new laser adds a complete channel.")],
        ["", T("OFDM: the prefix removes the echoes of the walls, and weak subcarriers can stay empty.")],
        ["", T("CDMA: nobody waits for a slot, and the receiver weakens the strong transmitter $L$ times.")],
      ], [
        mini(80, { x: [0, 4], y: [-1.2, 1.2], pad: { l: 10, r: 40, t: 6, b: 6 }, curves: [{ f: (t) => cos(TAU * 5 * t), cls: "s0", n: 1600 }] }), W("channel", { kind: "fibre", w: FW, h: 80 }),
        mini(80, { x: [0, 10], y: [0, 1.2], xaxis: "bottom", pad: { l: 10, r: 40, t: 6, b: 6 }, curves: [[1, 1], [2.2, 0.6], [3.7, 0.45], [5.4, 0.3], [7.2, 0.18]].map(([c, a]) => ({ f: (t) => a * Math.exp(-Math.pow((t - c) / 0.22, 2)), x: [c - 0.8, c + 0.8], n: 300, cls: "s0", fill: "fd" })) }),
        spec(80, { y: [0, 1.3], pad: { l: 10, r: 40, t: 6, b: 6 }, curves: [1.2, 2.8, 4.4, 8.6].map((c, i) => ({ f: (f) => [0.2, 0.3, 0.16, 0.24][i] * Math.exp(-Math.pow((f - c) / 0.3, 2)), x: [c - 1, c + 1], n: 300, cls: "s2", fill: "f2" })).concat({ f: (f) => 1.15 * Math.exp(-Math.pow((f - 6.4) / 0.2, 2)), n: 2000, cls: "sd", fill: "fd" }) }),
      ], { labelw: 0, letters: true, rowh: 80, gap: 8 })),

    ];

    const review = [

      /* ---------------- 7. Chapter review ---------------- */
      divider(P7, W("muxSys", { w: FW, h: 340, lw: 34, in: NAME, mode: "slots", box: ["", ""] })),

      { kind: "summary", part: P7, title: "Summary",
        cols: [[
          DEF([
            ["1", 2, "Pulse modulation", "PAM changes the height, PWM the width and PPM the position. Value = rest value + constant × $m$."],
            ["2", 1, "Pulse width modulation", "The average is $DA$. A switch loses little power, so PWM controls motors, light and heat."],
            ["3", 4, "PPM, and choosing", "PPM needs little energy, but an exact clock. AM, FM and PM are for antennas, and PWM is for power."],
          ], { gap: 14 }),
        ], [
          DEF([
            ["4", 0, "FDM: a band for each signal", "Real filters need guard bands: $B_T = NB_s + (N - 1)B_g$."],
            ["5", 0, "TDM: time slots", "$R_T = (Nn + b)F$. The receiver must find the start of each frame. An E1 line has 32 slots."],
            ["6", 0, "WDM, CDMA and OFDM", "WDM: a wavelength for each signal. CDMA: a code. OFDM: many slow subcarriers against echoes."],
          ], { gap: 14 }),
        ]],
        bottom: [T("Choose a method by the signals (analog or bits, constant or with pauses), by the channel (echoes, disturbances, free bandwidth) and by the cost of the equipment.")] },

      { kind: "formulas", part: P7, title: "Key formulas (1): PAM, PWM and PPM",
        cols: [[
          KEY("\\cH{A} = \\cH{A_0} + \\cH{k_a}m, \\qquad \\cT{\\tau} = \\cT{\\tau_0} + \\cT{k_w}m"),
          KEY("\\cS{t_p} = \\cS{t_0} + \\cS{k_t}m, \\qquad |m| \\le m_{\\max}"),
          KEY("\\text{constant} = \\dfrac{\\text{change of the value}}{\\text{change of } m}"),
          KEY("m = \\dfrac{\\text{value} - \\text{rest value}}{\\text{constant}}"),
        ], [
          KEY("\\cT{D} = \\dfrac{\\cT{\\tau}}{\\cT{T_s}}"),
          KEY("\\text{comparator: } \\;\\; \\cT{D} = \\dfrac{1}{2} + \\dfrac{m}{2\\cH{V_c}}"),
          KEY("\\cH{V_{\\text{avg}}} = \\cT{D}\\cH{A}"),
        ]] },

      { kind: "formulas", part: P7, title: "Key formulas (2): multiplexing",
        cols: [[
          KEY("\\cT{B_T} = N\\cT{B_s} + (N - 1)\\cT{B_g}"),
          KEY("N \\le \\dfrac{\\cT{B_T + B_g}}{\\cT{B_s + B_g}} \\;\\;\\text{(rounded down)}"),
          KEY("\\cT{R_T} = (\\cH{Nn + b})\\,\\cT{F}, \\qquad \\cR{\\eta} = \\dfrac{\\cH{Nn}}{\\cH{Nn + b}}"),
          KEY("\\cT{T_f} = \\dfrac{1}{\\cT{F}} = \\dfrac{\\cH{n}}{\\cT{R_b}}, \\qquad \\cT{T_b} = \\dfrac{1}{\\cT{R_T}}"),
        ], [
          KEY("\\text{E1: } \\cH{32 \\times 8} \\times \\cT{8000} = \\cT{2.048}\\ \\text{Mb/s}"),
          KEY("\\text{T1: } (\\cH{24 \\times 8 + 1}) \\times \\cT{8000} = \\cT{1.544}\\ \\text{Mb/s}"),
          KEY("\\text{bit of a user} = \\dfrac{1}{L}\\textstyle\\sum s\\,w, \\qquad \\cT{R_c} = L\\,\\cT{R_b}"),
          KEY("\\text{WDM: } \\cT{f} = \\dfrac{c}{\\cT{\\lambda}}, \\qquad \\text{OFDM: } \\cT{\\Delta f} = \\dfrac{1}{\\cT{T_u}}"),
        ]] },

      { kind: "terms", part: P7, title: "Key terms (1)",
        blocks: [TB(["Term", "Meaning"], [
          ["slot $T_s$", "the time of one pulse, equal to the time between two samples"],
          ["pulse amplitude modulation (PAM)", "the height of each pulse follows its sample"],
          ["pulse width modulation (PWM)", "the width of each pulse follows its sample"],
          ["pulse position modulation (PPM)", "the time of each pulse in its slot follows its sample"],
          ["duty cycle $D$", "the part of the slot in which the pulse is on"],
          ["rest value", "the height, width or position for $m = 0$"],
          ["saturation", "the message is outside $\\pm m_{\\max}$, and the pulse cannot follow it"],
          ["comparator", "a circuit that shows which of two voltages is higher"],
          ["inverter", "a circuit of switches that makes AC from DC"],
        ], { full: true, widths: [440, null] })] },

      { kind: "terms", part: P7, title: "Key terms (2)",
        blocks: [TB(["Term", "Meaning"], [
          ["multiplexing, multiple access", "several signals over one channel, from one place or from different places"],
          ["guard band", "an empty band between two channels, in which a filter can fall"],
          ["frame and time slot", "one round of all the signals, and the part of one signal in it"],
          ["framing bits", "known bits that mark the start of a frame"],
          ["synchronization", "transmitter and receiver use the same clock and the same start"],
          ["chip", "one value ±1 of a code. $L$ chips carry one bit"],
          ["orthogonal codes", "codes whose products, chip by chip, have the sum 0"],
          ["subcarrier", "one of the many slow carriers of an OFDM signal"],
          ["cyclic prefix", "a copy of the end of an OFDM symbol, sent before the symbol"],
        ], { full: true, widths: [360, null] })] },

      { kind: "review", part: P7, title: "Review questions",
        blocks: [L([
          "Why does noise on the flat top of a pulse harm PAM, but not PWM?",
          "A PPM receiver loses its clock for a moment. Why are all its values wrong?",
          "Why does the motor in a PWM drive not stop between two pulses?",
          "Why does FDM need guard bands, but OFDM does not need them between its subcarriers?",
          "A TDM line gets twice as many channels. What happens to its bit rate, a frame and a slot?",
          "Two CDMA users have the same code. One sends +1, the other −1. What is received?",
        ], { ordered: true })],
        answer: [L([
          "In PAM, the height is the message. In PWM, only the times of the edges count.",
          "The position is counted from the start of the slot. A wrong start shifts every value.",
          "Its coil keeps the current going, so only the average voltage counts.",
          "A real filter needs room to fall. OFDM uses no filters: the subcarriers are orthogonal.",
          "The bit rate doubles. A frame lasts as long as before ($n/R_b$), so a slot is half as long.",
          "The sum is 0, so the receiver reads 0: both bits are lost.",
        ], { ordered: true })] },

      homework(1, 1, [
          "The samples of a message are 1.5 V, −2 V and 0.5 V, one every 200 µs. A PAM modulator has the rest height 3 V and 1 V/V. A PWM modulator has the rest width 100 µs, and a PPM modulator has the rest position 90 µs. Both change by 40 µs for each volt. Find the heights, widths and positions, and draw the signals. Which message voltages saturate the PWM modulator?",
          "A flow meter sends its value with PPM. The pulse stands at 35 µs for 20 m³/h, and at 65 µs for 80 m³/h. The meter is linear up to 100 m³/h. Where is the pulse for 0 m³/h? Which flow belongs to 50 µs? What does a pulse at 80 µs tell the operator?",
        ], [
          "Heights $3 + m$: 4.5, 1, 3.5 V. Widths $100 + 40m$: 160, 20, 120 µs. Positions $90 + 40m$: 150, 10, 110 µs. The width is 200 µs at $100/40 = 2.5$ V and 0 at −2.5 V: outside ±2.5 V it saturates.",
          "$k_t = (65 - 35)/(80 - 20) = 0.5$ µs for 1 m³/h. 0 m³/h: $35 - 0.5 \\times 20 = 25$ µs. 50 µs: $(50 - 25)/0.5 = 50$ m³/h. 80 µs: $(80 - 25)/0.5 = 110$ m³/h, above 100. The meter saturates: the flow is too high to be measured.",
        ]),

      homework(2, 3, [
          "Choose AM, FM, PM or PWM, and give two reasons and one weakness for each choice. (a) The charging power of an electric ferry must be set between 5% and 100%. (b) A bus company wants clear speech with its buses, but the engines make electric noise.",
          "A water company may use the band from 420 to 425 MHz. Its radios use FM with a frequency deviation of 15 kHz and messages up to 5 kHz. Guard bands of 10 kHz separate the channels. Find the bandwidth of one channel with Carson's rule, the number of channels and the centre of channel 3. There are 45 stations, and each one needs two channels. Is the band wide enough?",
        ], [
          "(a) PWM: almost no loss, and a microcontroller makes it. Its steep edges disturb radios. (b) FM: the receiver ignores noise in the amplitude, and the amplifier is efficient. Its channel is wide.",
          "$B_s = 2(15 + 5) = 40$ kHz. $N \\le (5000 + 10)/(40 + 10) = 100.2$: 100 channels. Centre of channel 3: $420 + 2 \\times 0.05 + 0.02 = 420.12$ MHz. Yes: $45 \\times 2 = 90$ channels are needed.",
        ]),

      homework(3, 5, [
          "A new substation needs 3 protection channels of 64 kb/s, 14 telephone calls of 64 kb/s and a camera of 1.5 Mb/s. How many E1 lines with 30 free slots are necessary, and how many slots stay free? A better camera coder needs only 768 kb/s. What changes?",
          "Four users have the codes $w_1 = (+1, +1, +1, +1)$, $w_2 = (+1, -1, +1, -1)$, $w_3 = (+1, +1, -1, -1)$ and $w_4 = (+1, -1, -1, +1)$. A receiver measures the chips 2, 0, −4 and −2 V. Which bits do the users send, and who is silent? One user is nearer than the others. Which one is it, and why?",
        ], [
          "$1500/64 = 23.4$: 24 slots. $3 + 14 + 24 = 41$ slots: 2 lines with 60 slots, and 19 stay free. With $768/64 = 12$ slots, the sum is 29: one line is enough, and 1 slot stays free.",
          "$w_1$: $(2 + 0 - 4 - 2)/4 = -1$. $w_2$: $(2 - 0 - 4 + 2)/4 = 0$, silent. $w_3$: $(2 + 0 + 4 + 2)/4 = +2$. $w_4$: $(2 - 0 + 4 - 2)/4 = +1$. The bits are −1, +1 and +1. User 3 is nearer: it arrives with 2 V, not 1 V.",
        ]),

      /* ---------------- 8. Examples to review at home ---------------- */
      divider(P8, W("tfPlane", { w: FW, h: 330, kind: "ofdma" })),

    ];

    const atHome = [

      home(P4, false, (() => {
        const ax = { h: 280, x: [0, 4.2], y: [0, 1.7], xaxis: "bottom", xticks: [0, 1, [2.2, "2.2"], [3.8, "3.8"]], yticks: [], yaxisLine: false, grid: false, xlabel: "kHz", pad: { l: 24, r: 66, t: 24, b: 42 } };
        const speech = band(1.15, 0.85, 1), lab = [[1.15, 0.5, "speech", "c", "c1"]];
        return solved(P4, "Example: speech and data on one line", "A power line carrier has a band of 4 kHz on a 115 kV line. A filter ends the speech at 2.0 kHz. The part from 2.2 to 3.8 kHz is free for the data channels of the remote control. Each data channel needs 240 Hz, with guard bands of 80 Hz between them. How many data channels fit, and where is the last one?", [
          ["Variables", T("Free band: $B_T = 3800 - 2200 = 1600$ Hz<br>$B_s = 240$ Hz, $B_g = 80$ Hz")],
          ["Equation", "N \\le \\dfrac{\\cT{B_T + B_g}}{\\cT{B_s + B_g}}"],
          ["Substitute", "N \\le \\dfrac{\\cT{1600 + 80}}{\\cT{240 + 80}} = \\dfrac{\\cT{1680}}{\\cT{320}} = 5.25 \\;\\Rightarrow\\; N = 5"],
          ["Channel 5", T("4 channels and 4 gaps are below it:"), "\\text{start: } \\cT{2200} + 4 \\times \\cT{320} = \\cT{3480}\\ \\text{Hz}", "\\text{end: } \\cT{3480} + \\cT{240} = \\cT{3720}\\ \\text{Hz}"],
          ["ans", T("5 channels. The last one is from 3480 to 3720 Hz.")],
        ], F(3, plot(Object.assign({ curves: [speech].concat(range(0, 4, 1).map((i) => band(2.32 + 0.32 * i, 0.12, 2))), labels: lab.concat([[2.32, 1.04, "1", "b", "c2"], [3.6, 1.04, "5", "b", "c2"]]) }, ax))), { gap: 9 });
      })()),

      home(P5, false, solved(P5, "Example: the telephone system of a ship", "The telephone system of a ship carries 20 calls. Each voice is sampled at 8 kSa/s and coded with 10 bits. A slot has one more bit for signalling, and a frame has one framing bit. Find the bit rate and the time of one bit. Is a cable for 1 MHz good enough? Which part of the bits is speech?", [
        ["One frame", T("20 slots of $10 + 1 = 11$ bits, and 1 framing bit: $20 \\times 11 + 1 = 221$ bits")],
        ["Line", T("One frame for each sample: 8000 per second"), "\\cT{R_T} = \\cH{221} \\times \\cT{8000} = \\cT{1\\,768\\,000}\\ \\text{b/s} = \\cT{1.768}\\ \\text{Mb/s}"],
        ["One bit", "\\cT{T_b} = 1/\\cT{R_T} = 1/\\cT{1\\,768\\,000} = \\cT{0.566}\\ \\text{µs}"],
        ["Cable", "\\cT{B_{\\min}} = \\cT{R_T}/2 = \\cT{1.768}/2 = \\cT{0.884}\\ \\text{MHz} < 1\\ \\text{MHz}"],
        ["Speech", "\\cH{20 \\times 10} = \\cH{200}\\ \\text{of}\\ \\cH{221}\\ \\text{bits}: \\;\\; 200/221 = \\cR{0.905}"],
        ["ans", T("1.768 Mb/s, 0.566 µs. The cable is good enough. 90.5% is speech.")],
      ], bar(200, { T: 12, rows: [{ y: 60, h: 56, slots: range(0, 9, 1).map((k) => [0.5 + k, 1, 1, "", k % 2 ? 0.15 : 0.32]).concat([[10.5, 1, 4, "", 0.5]]), spans: [[0.5, 10.5, "speech", 1]] }], labels: [[11.5, 38, "signalling", "r", "c4"]] }), { labelw: 116, gap: 8 })),

      home(P5, true, solved(P5, "Example: an unknown line on the oscilloscope", "An engineer measures an old TDM line without documents. One bit lasts 2 µs. The same 5 bits come again every 250 µs: they mark the start of a frame. The rest of a frame has slots of 8 bits. How many bits and how many slots does a frame have? How many bits per second does one channel carry? Which part of the line is used for the framing?", [
        ["Frame", "\\cT{250}/\\cT{2} = \\cH{125}\\ \\text{bits}", "\\cT{F} = 1/(\\cT{250}\\ \\text{µs}) = \\cT{4000}\\ \\text{frames per second}"],
        ["Slots", "N = \\dfrac{\\cH{125 - 5}}{\\cH{8}} = \\dfrac{\\cH{120}}{\\cH{8}} = 15"],
        ["Channel", "\\cT{R_b} = \\cH{8} \\times \\cT{4000} = \\cT{32\\,000}\\ \\text{b/s}"],
        ["Framing", "\\cH{5}/\\cH{125} = 0.04 = \\cR{4\\%}"],
        ["ans", T("125 bits, 15 slots with 32 kb/s each. 4% is framing.")],
      ], bar(220, { T: 12, rows: [{ y: 60, h: 56, slots: [[0, 1, "d", "", 0.7]].concat(range(0, 9, 1).map((k) => [1 + k, 1, 1, "", k % 2 ? 0.15 : 0.32])).concat([[11, 1, "d", "", 0.7]]), spans: [[0, 11, "250 µs", 1]] }], labels: [[0, 38, "5 bits", "l"], [12, 38, "5 bits", "r"]] }), { labelw: 96, gap: 12 })),

    ];
    return { lecture, review, atHome };
  })();

  App.registerChapter({
    id: "06-08-2", week: 7, title: "Pulse Modulation and Multiplexing", pt: 16,
    slides: [].concat(from7.lecture, from8.lecture, from8.review, from7.atHome, from8.atHome),
  });
})();
