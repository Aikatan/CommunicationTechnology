/* Chapter 7 - Pulse Modulation and Baseband Coding
   The look of Chapters 1 to 3: content 18 pt, text 60 : figure 40 on every slide with a figure.
   Colours: orange = height (PAM, voltage, power), blue = time, frequency and bandwidth (PWM), purple = shift (PPM),
   green = result (the quantized value, the staircase, the output of a filter).
   One letter, one meaning: m = message or sample, i = number of a sample, A = height of a pulse, tau = its width,
   D = duty cycle, n = bits per sample, delta = step of a delta modulator, N = number of bits.
   A step that uses a ready-made formula shows it in the step: rule(tex). */
(function () {
  const { T, L, M, TB, W, G, F, PB, FL, KEY, DEF, DRAW, PARTS, SP } = App.B;
  const P1 = "Pulse modulation and PAM", P2 = "Pulse width modulation", P3 = "Pulse position modulation", P4 = "Choosing a modulation",
    P5 = "Pulse code modulation", P6 = "Line codes", P7 = "Delta modulation", P8 = "Chapter review";
  const PI = Math.PI, TAU = 2 * PI, cos = Math.cos, sin = Math.sin, exp = Math.exp, abs = Math.abs, floor = Math.floor,
    { sinc } = App.dsp;

  /* ---- slides: text on the left, figure on the right ---- */
  const FW = 434, COLW = [652, FW];
  const two = (kind, part, title, left, fig, o) => Object.assign({ kind, part, title, colw: COLW, cols: [[].concat(left), [].concat(fig)] }, o);
  const concept = (part, title, left, fig, o) => two("concept", part, title, left, fig, o);
  // show: [[k, n]] = the figure k (from 0) appears with the step n, because it shows a result
  const example = (part, title, given, find, rows, fig, { show = [], ...o } = {}) => two("example", part, title, FL(rows, Object.assign({ labelw: 128, gap: 18 }, o)), [].concat(fig).map((b, k) => { const at = show.find((x) => x[0] === k); return at ? F(at[1], b) : b; }), { top: [PB(given, find)] });
  const practice = (part, title, problem, rows, fig, o) => two("practice", part, title, FL(rows, Object.assign({ labelw: 128, guide: true, gap: 18 }, o)), fig, { top: [PB(problem)] });
  // a rule that a step uses, in grey (never only a code)
  const rule = (tex) => M("\\text{Rule: }" + tex, { style: { color: "var(--dim)" } });
  // a slide that the students read at home: the kicker says so
  const selfStudy = (x) => Object.assign(x, { kicker: "Self-study · " + (App.KINDS[x.kind] || x.kind) + " · " + x.part });

  /* ---- figures ---- */
  const plot = (o) => W("fnplot", Object.assign({ w: FW, h: 320, xlabelAnchor: "bl", xaxis: "zero", pad: { l: 58, r: 88, t: 34, b: 42 } }, o));
  // a small graph without numbers
  const mini = (h, o) => W("fnplot", Object.assign({ w: FW, h, x: [0, 8], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", xlabel: "$t$", xlabelAnchor: "bl", pad: { l: 10, r: 40, t: 18, b: 4 } }, o));
  const range = (a, b, d) => Array.from({ length: Math.round((b - a) / d) + 1 }, (_, k) => a + k * d);
  const dashed = (f, o) => Object.assign({ f, cls: "sd pl-dash pl-thin", n: 1200 }, o);
  const noTicks = (a, b, d) => range(a, b, d).map((v) => [v, ""]);

  /* ---- pulses ---- */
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

  // the slide before each part
  const ALL = [P1, P2, P3, P4, P5, P6, P7, P8];
  const divider = (part, body) => two("divider", part, part, PARTS(ALL, ALL.indexOf(part)), W("fnplot", Object.assign({ w: FW, h: 360, x: [0, 8], y: [-1.3, 1.3], xticks: [], yticks: [], grid: false, xaxis: "zero", pad: { l: 14, r: 30, t: 24, b: 10 } }, body)),
    { kicker: "Part " + (ALL.indexOf(part) + 1) + " of " + ALL.length });

  App.registerChapter({
    id: "07", week: 7, title: "Pulse Modulation and Baseband Coding", pt: 18,
    slides: [

      /* ---------------- 1. Pulse modulation and PAM ---------------- */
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
          ["$m$", 0, "The sample, in volts", "$A_0$, $\\tau_0$ and $t_0$ are the rest values, for $m = 0$."],
          ["$k$", 0, "The constant, from two known pulses", "Change of the value, divided by the change of $m$"],
        ], { gap: 9 }),
      ], [
        plot({ h: 350, x: [-6, 6.4], y: [0, 110], xaxis: "bottom", xticks: [[-4, "$-m_{\\max}$"], [0, "0"], [4, "$m_{\\max}$"]], yticks: [[50, "$t_0$"], [100, "$T_s$"]], xlabel: "$m$", ylabel: "position $t_p$ of a PPM pulse", pad: { l: 40, r: 54, t: 34, b: 42 }, curves: [{ f: (m) => 50 + 10 * Math.max(-4, Math.min(4, m)), cls: "s4", n: 1201 }], hlines: [[100, "sd pl-dash"]], rises: [[2.6, 50, 76, 4, ""]], spans: [[0, 2.6, 50, "0", ""]], dots: [[-4, 10, "f4 s4"], [4, 90, "f4 s4"]] }),
        T("The line ends at $\\pm m_{\\max}$, the largest message. A larger sample cannot move the pulse further: the modulator <b>saturates</b>."),
      ]),

      { kind: "visual", part: P1, title: "The model for one pulse",
        blocks: [
          T("One slot of 100 µs. For $m = 0$, the height is 5 V, and the width and the position are 50 µs. The constants are 1 V/V and 10 µs/V, and $m_{\\max} = 4$ V. On the website, the slider changes the sample."),
          W("pulseModel", { m: 2 }),
        ] },

      concept(P1, "Pulse amplitude modulation", DEF([
        ["1", 2, "$A_0 = 0$: pulses of both signs", "A negative sample gives a negative pulse. The line must carry both signs."],
        ["2", 2, "$A_0 > k_am_{\\max}$: only positive pulses", "The rest height lifts all pulses above 0. The light in a fibre needs this, because light is never negative."],
        ["3", 0, "Noise adds to the height", "The height is the message, so the receiver cannot remove the noise. A noise voltage $v_n$ gives the error $v_n/k_a$."],
      ], { rowh: 143, gap: 14 }), [
        mini(148, { curves: [pulses(pamList(0.4, 0), 2), dashed(msg)], labels: [[5.1, 1.2, "$A = k_am$", "tl", "c2"]] }),
        mini(148, { y: [0, 2.7], curves: [pulses(pamList(0.4, 1.2), 2), dashed((t) => 1.2 + msg(t)), { f: () => 1.2, n: 2, cls: "sd pl-thin" }], labels: [[5.1, 2.75, "$A = A_0 + k_am$", "tl", "c2"]] }),
        mini(148, { y: [-0.3, 2.7], curves: [{ f: (t) => (t - floor(t) < 0.4 ? 1.2 + msg(floor(t)) : 0) + 0.13 * noise(t), x: [0, 7.99], cls: "s2 pl-thin", n: 800 }] }),
      ], { top: [T("A sample-and-hold circuit makes the pulses: it holds each sample for the time $\\tau$.")] }),

      concept(P1, "A low-pass filter gives the message back", [
        T("The <b>duty cycle</b> $D = \\tau/T_s$ is the part of the slot that the pulse fills. The filter replaces the pulses by their average:"),
        FL([
          ["Area", "\\text{one pulse: } \\cH{A} \\times \\cT{\\tau}"],
          ["Average", "\\dfrac{\\text{area}}{\\text{slot}} = \\dfrac{\\cH{A}\\,\\cT{\\tau}}{\\cT{T_s}} = \\cT{D}\\,\\cH{A}"],
          ["Message", "\\cH{A} = \\cH{A_0 + k_am} \\;\\text{ goes into the average.}"],
        ], { labelw: 104, gap: 12, frag: false }),
        KEY("\\cR{\\text{output}} = \\cT{D}\\cH{A_0} + \\cT{D}\\cH{k_a}\\,m(t)", { tone: "ans" }),
        T("$DA_0$ is a DC value, and a capacitor removes it. Short pulses give a small output, so an amplifier follows. The cutoff frequency lies between $W$ and $f_s - W$, where the first copy of the spectrum starts."),
      ], [[0.25, "$D = 0.25$, $A_0 = 0$"], [0.75, "$D = 0.75$, $A_0 = 0$"]].map(([d, name]) =>
        mini(226, { y: [-1.2, 1.75], curves: [pulses(pamList(d, 0), 2), dashed(msg), { f: (t) => d * msg(t - d / 2), cls: "s3" }], labels: [[0.15, 1.82, name + ": <span class='c3'>output</span>", "tl"]] }))),

      example(P1, "Example: the pulses of a tone", "$m(t) = 2\\cos(2\\pi \\cdot 1000t)$ V, <b class='c1'>$f_s = 8$ kSa/s</b>, <b class='c2'>$A_0 = 3$ V</b>, <b class='c2'>$k_a = 0.5$</b>, <b class='c1'>$D = 0.4$</b>", "five heights, and the output", [
        ["Variables", T("$T_s = 1/8000 = 125$ µs, and sample $i$ at $iT_s$")],
        ["Equation", "\\cH{A} = \\cH{A_0} + \\cH{k_a}m", "\\cR{\\text{filter output}} = \\cT{D}\\cH{A_0} + \\cT{D}\\cH{k_a}\\,m(t)"],
        ["Substitute", "m = 2\\cos(2\\pi \\cdot 1000 \\cdot iT_s) = 2\\cos(\\tfrac{\\pi}{4} i)", "m = 2, \\;\\; 1.41, \\;\\; 0, \\;\\; {-}1.41, \\;\\; {-}2 \\text{ V}"],
        ["Calculate", "\\cH{A} = 3 + 0.5m = \\cH{4, \\;\\; 3.71, \\;\\; 3, \\;\\; 2.29, \\;\\; 2} \\text{ V}"],
        ["ans", T("Heights from 4 V to 2 V.<br>Output: $1.2 + 0.4\\cos(2\\pi \\cdot 1000t)$ V")],
      ], plot({ x: [0, 8], y: [0, 5.4], xticks: [[0, "0"], [2, "250"], [4, "500"], [6, "750"]], yticks: [0, 2, 3, 4], xlabel: "$t$ (µs)", ylabel: "$A$ (V)", pad: { l: 40, r: 88, t: 34, b: 42 }, curves: [pulses(slots.map((i) => [i, i + 0.4, 3 + cos(PI * i / 4)]), 2), dashed((t) => 3 + cos(PI * t / 4))] }), { gap: 13, show: [[0, 4]] }),

      (() => {
        const vals = [2, -1, 0, 3], ax = { x: [0, 400], xaxis: "bottom", grid: true, xlabel: "", pad: { l: 40, r: 20, t: 8, b: 6 } }, px = { x: [0, 400 - 1e-6] };
        const xt = noTicks(0, 400, 20), xl = range(0, 400, 20).map((v) => [v, v % 100 ? "" : String(v)]);
        const fig = (o, list, k, step, h) => DRAW(mini(h, Object.assign({}, ax, o)), mini(h, Object.assign({}, ax, o, { curves: [pulses(list, k, px)] })), { step });
        const w = (m) => 40 + 10 * m;
        return practice(P1, "Practice: draw PAM, PWM and PPM", "The samples of a message are 2 V, −1 V, 0 V and 3 V, one every 100 µs. Draw three signals: (a) PAM with the rest height 4 V, 1 V/V and pulses of 40 µs, (b) PWM with the rest width 40 µs and 10 µs/V, (c) PPM with the rest position 40 µs, 10 µs/V and pulses of 10 µs. Say what each one changes, and what it keeps.", [
          ["", T("$A = 4 + m$: 6, 3, 4 and 7 V.<br>The height changes. The width and the position stay.")],
          ["", T("$\\tau = 40 + 10m$: 60, 30, 40 and 70 µs.<br>The width changes. The height and the start stay.")],
          ["", T("$t_p = 40 + 10m$: 60, 30, 40 and 70 µs. Only the time changes: a pulse starts where the PWM pulse ends.")],
        ], [
          fig({ y: [0, 8.6], xticks: xt, yticks: [[2, ""], [4, "4"], [6, ""], [8, "8"]] }, vals.map((m, i) => [100 * i, 100 * i + 40, 4 + m]), 2, 1, 98),
          fig({ y: [0, 1.35], xticks: xt }, vals.map((m, i) => [100 * i, 100 * i + w(m), 1]), 1, 2, 98),
          fig({ y: [0, 1.35], xticks: xl, pad: { l: 40, r: 20, t: 8, b: 40 } }, vals.map((m, i) => [100 * i + w(m), 100 * i + w(m) + 10, 1]), 4, 3, 132),
        ], { labelw: 0, letters: true, rowh: 98, gap: 8 });
      })(),

      practice(P1, "Practice: the temperature of a transformer", "A sensor in a transformer gives 0 V to 5 V for 0 °C to 150 °C. Its samples are sent with PAM: a pulse is 1 V high for 0 V, and 5 V high for 5 V. The receiver measures a pulse of 3.72 V. Which temperature is this? The cable adds noise of up to 40 mV. How large can the error in °C be? Why does an amplifier in the receiver not help?", [
        ["Variables", T("$A_0 = 1$ V, $v_n = 0.04$ V, $150/5 = 30$ °C/V")],
        ["Constant", "\\cH{k_a} = \\dfrac{\\text{change of } \\cH{A}}{\\text{change of } m} = \\dfrac{5 - 1}{5 - 0} = \\cH{0.8}"],
        ["Sample", "m = \\dfrac{\\cH{A - A_0}}{\\cH{k_a}} = \\dfrac{3.72 - 1}{0.8} = 3.4 \\text{ V}"],
        ["Error", "\\dfrac{\\cH{v_n}}{\\cH{k_a}} = \\dfrac{0.04}{0.8} = 0.05 \\text{ V}, \\quad 0.05 \\times 30 = 1.5"],
        ["ans", T("$3.4 \\times 30 = 102$ °C, ±1.5 °C. An amplifier also raises the noise.")],
      ], plot({ h: 270, x: [0, 5.6], y: [0, 6.4], xaxis: "bottom", xticks: [0, 1, 2, 3, 4, 5], yticks: [0, 1, 3, 5], xlabel: "$m$ (V)", ylabel: "height of the pulse (V)", pad: { l: 40, r: 88, t: 34, b: 42 }, curves: [{ f: (m) => 1 + 0.8 * m, x: [0, 5], cls: "s0" }] }), { gap: 10 }),

      practice(P1, "Practice: pulses that share a line", "Many telephone voices share one line. Each is sampled 8000 times per second and sent with PAM pulses of 4 µs. A gap of 1.2 µs follows each pulse. How many voices can share the line? The receiver has a low-pass filter. By how many decibels is a voice weaker behind it than with pulses that fill the whole slot?", [
        ["Variables", T("$f_s = 8$ kSa/s, $\\tau = 4$ µs, gap 1.2 µs")],
        ["Equation", "\\cT{T_s} = \\dfrac{1}{\\cT{f_s}}, \\quad \\text{voices} = \\dfrac{\\cT{T_s}}{\\cT{\\tau} + \\text{gap}}, \\quad \\cT{D} = \\dfrac{\\cT{\\tau}}{\\cT{T_s}}"],
        ["Substitute", "\\cT{T_s} = \\cT{125} \\text{ µs}, \\;\\; \\dfrac{125}{4 + 1.2} = 24.04, \\;\\; \\cT{D} = \\dfrac{4}{125}"],
        ["Loss", T("The output is $D$ times the message:"), "20\\log_{10}\\cT{0.032} = \\cH{-29.9} \\text{ dB}"],
        ["ans", T("24 voices, each 29.9 dB weaker")],
      ], mini(230, { x: [0, 4.4], y: [0, 1.7], xaxis: "bottom", pad: { l: 10, r: 40, t: 34, b: 10 }, curves: [0, 1, 2, 3].map((j) => pulses([[j, j + 0.77, [1.1, 0.7, 1.3, 0.9][j]]], "0", { x: [j, Math.min(4.35, j + 0.999)] })), labels: range(1, 4, 1).map((k) => [k - 0.62, 1.42, "voice " + k, "b"]).map((l, j) => [l[0], [1.12, 0.72, 1.32, 0.92][j], "" + (j + 1), "b"]).concat([[0.12, 2, "pulses of the voices 1 to 4", "tl"]]) }), { gap: 10 }),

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
          ["Slot", T("In the time $T_s$, the sawtooth rises from $-V_c$ to $V_c$: a rise of $2V_c$.")],
          ["Pulse", T("In the time $\\tau$, it rises from $-V_c$ to $m$: a rise of $m + V_c$.")],
          ["Ratio", T("Times and rises have the same ratio:"), "\\dfrac{\\cT{\\tau}}{\\cT{T_s}} = \\dfrac{m + \\cH{V_c}}{2\\cH{V_c}}"],
        ], { labelw: 76, gap: 12, frag: false }),
        KEY("\\cT{D} = \\dfrac{1}{2} + \\dfrac{m}{2\\cH{V_c}}", { tone: "ans" }),
        T("So $\\tau_0 = T_s/2$ and $k_w = T_s/(2V_c)$. Outside $\\pm V_c$ it saturates."),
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

      concept(P2, "The average and the power of PWM", [
        T("The pulses have the height $A$ and the duty cycle $D$, and the load is a resistor $R$."),
        FL([
          ["Average", T("Area of one pulse, divided by the slot:"), "\\cH{V_{\\text{avg}}} = \\dfrac{\\cH{A}\\,\\cT{\\tau}}{\\cT{T_s}} = \\cT{D}\\cH{A}"],
          ["Power", T("The load gets $A^2/R$ for the part $D$:"), "\\cH{P} = \\cT{D}\\,\\dfrac{\\cH{A}^2}{R}"],
          ["RMS value", T("RMS (root mean square): the DC voltage with the same power"), "\\dfrac{\\cH{V_{\\text{rms}}}^2}{R} = \\cT{D}\\,\\dfrac{\\cH{A}^2}{R} \\;\\Rightarrow\\; \\cH{V_{\\text{rms}}} = \\cH{A}\\sqrt{\\cT{D}}"],
        ], { labelw: 132, gap: 14, frag: false }),
        T("A low-pass filter gives $V_{\\text{avg}}$, so it gives the message back."), SP(2),
      ], [
        plot({ h: 236, x: [0, 4], y: [0, 1.35], xticks: [], yticks: [[0.4, "$DA$"], [1, "$A$"]], grid: false, xlabel: "$t$", ylabel: "voltage, $D = 0.4$", pad: { l: 78, r: 50, t: 34, b: 10 }, curves: [pulses(range(0, 3, 1).map((i) => [i, i + 0.4, 1]), 2, { x: [0, 3.999] }), { f: () => 0.4, n: 2, cls: "s3" }] }),
        plot({ h: 232, x: [0, 4], y: [0, 1.35], xticks: [], yticks: [[0.4, "$P$"], [1, "$A^2/R$"]], grid: false, xlabel: "$t$", ylabel: "power in $R$", pad: { l: 78, r: 50, t: 34, b: 10 }, curves: [pulses(range(0, 3, 1).map((i) => [i, i + 0.4, 1]), 2, { x: [0, 3.999] }), { f: () => 0.4, n: 2, cls: "s3" }] }),
      ]),

      example(P2, "Example: widths from a comparator", "The sawtooth goes from <b class='c2'>−4 V to 4 V</b> at <b class='c1'>20 kHz</b>. The samples are <b>1.6 V</b> and <b>−2.4 V</b>.", "both widths, and the sample for 90%", [
        ["Variables", T("$V_c = 4$ V, $T_s = 1/20\\,000 = 50$ µs")],
        ["Equation", "\\cT{D} = \\dfrac{1}{2} + \\dfrac{m}{2\\cH{V_c}}, \\qquad \\cT{\\tau} = \\cT{D\\,T_s}"],
        ["Substitute", "\\cT{D} = 0.5 + 1.6/8 = \\cT{0.7}", "\\cT{D} = 0.5 - 2.4/8 = \\cT{0.2}"],
        ["Calculate", "0.7 \\times 50 = \\cT{35} \\text{ µs}, \\quad 0.2 \\times 50 = \\cT{10} \\text{ µs}"],
        ["For 90%", "m = (\\cT{D} - 0.5) \\times 2\\cH{V_c} = 0.4 \\times 8 = 3.2 \\text{ V}"],
        ["ans", T("35 µs and 10 µs. A sample of 3.2 V gives 90%.")],
      ], [
        plot({ h: 210, x: [0, 100], y: [-4.8, 5.6], xticks: [0, 50, 100], yticks: [[-4, "−4"], 0, 4], grid: false, xlabel: "$t$ (µs)", ylabel: "$c(t)$ and $m$ (V)", pad: { l: 40, r: 88, t: 34, b: 42 }, curves: range(0, 1, 1).map((i) => ({ f: (t) => -4 + 8 * (t / 50 - i), x: [50 * i, 50 * i + 49.99], n: 2, cls: "s1" })).concat([{ f: () => 1.6, x: [0, 49.9], n: 2, cls: "s0" }, { f: () => -2.4, x: [50, 100], n: 2, cls: "s0" }]) }),
        plot({ h: 170, x: [0, 100], y: [0, 1.6], xticks: [0, 35, 60, 100], yticks: [], grid: false, xlabel: "$t$ (µs)", ylabel: "output", pad: { l: 40, r: 88, t: 30, b: 42 }, curves: [pulses([[0, 35, 1], [50, 60, 1]], 1, { x: [0, 99.99] })] }),
      ], { gap: 10, show: [[1, 4]] }),

      concept(P2, "A switch loses less than a resistor", [
        T("A motor needs 12 V and 2 A, but the supply has 24 V. The motor gets $12 \\times 2 = 24$ W in both cases."),
        DEF([
          ["1", 2, "A resistor in series, always on", "It takes the other 12 V, so it heats with $12 \\times 2 = 24$ W. Half of the energy is lost."],
          ["2", 3, "A transistor as a switch, $D = 50$%", "Off: no current, so no loss. On: it is a resistor of only 0.05 Ω. It loses $0.05 \\times 2^2 = 0.2$ W for half of the time: 0.1 W."],
          ["3", 0, "The diode of the switch", "It carries the 2 A while the switch is off. At 0.7 V this is $0.7 \\times 2 = 1.4$ W for half of the time: 0.7 W."],
        ], { gap: 12 }),
        T("The efficiency rises from 50% to $24/24.8 = 97$%."),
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

      (() => {
        const N = 12, mm = (t) => 0.8 * sin(TAU * t), c = (t) => { const u = ((t * N) % 1 + 1) % 1; return abs(4 * u - 2) - 1; };
        const tri = { f: c, cls: "s1 pl-thin", n: 2401 };
        return concept(P2, "A sine wave from PWM: the inverter", [
          T("An <b>inverter</b> makes AC from DC. Its switches give $+A$ or $-A$, and a comparator with a triangle controls them."),
          FL([
            ["Average", T("$+A$ for the part $D$, and $-A$ for the rest:"), "\\cH{v_{\\text{avg}}} = \\cT{D}\\cH{A} - (1 - \\cT{D})\\cH{A} = (2\\cT{D} - 1)\\cH{A}"],
            ["Control", rule("D = \\tfrac{1}{2} + m/(2V_c)"), "2\\cT{D} - 1 = m/\\cH{V_c}"],
          ], { labelw: 104, gap: 12, frag: false }),
          KEY("\\cH{v_{\\text{avg}}}(t) = \\dfrac{\\cH{A}}{\\cH{V_c}}\\,m(t)", { tone: "ans" }),
          T("For a message of 50 Hz with the amplitude $A_m$, a filter gives a sine of 50 Hz with the amplitude $A\\,A_m/V_c$."),
          T("Uses: solar inverters, drives of three-phase motors and uninterruptible power supplies"),
        ], [
          mini(212, { x: [0, 1], y: [-1.15, 1.75], curves: [tri, { f: mm, cls: "s0" }], labels: [[0.02, 1.8, "message, and <span class='c1'>triangle</span>", "tl"]] }),
          mini(236, { x: [0, 1], y: [-1.2, 1.75], curves: [{ f: (t) => (mm(t) > c(t) ? 1 : -1), x: [0, 0.99999], cls: "s2 pl-thin", fill: "f2", n: 3000 }, { f: mm, cls: "s3" }], labels: [[0.02, 1.8, "$\\pm A$, and <span class='c3'>its average</span>", "tl", "c2"]] }),
        ]);
      })(),

      example(P2, "Example: the motor of a conveyor", "A DC motor turns <b>2400</b> times per minute at its full voltage of <b class='c2'>48 V</b>. The sawtooth goes from <b class='c2'>−5 V to 5 V</b> at <b class='c1'>20 kHz</b>.", "$V_{\\text{avg}}$, $\\tau$ and $m$ for 1500 per minute", [
        ["Variables", T("$A = 48$ V, $V_c = 5$ V, $T_s = 50$ µs")],
        ["Equation", T("The speed is proportional to $V_{\\text{avg}} = DA$:"), "\\cT{D} = \\dfrac{\\text{speed}}{\\text{full speed}}, \\qquad \\cT{D} = \\dfrac{1}{2} + \\dfrac{m}{2\\cH{V_c}}"],
        ["Substitute", "\\cT{D} = 1500/2400 = \\cT{0.625}", "m = (0.625 - 0.5) \\times 2 \\times 5 = 1.25 \\text{ V}"],
        ["Calculate", "0.625 \\times 48 = \\cH{30} \\text{ V}, \\;\\; 0.625 \\times 50 = \\cT{31.25} \\text{ µs}"],
        ["ans", T("30 V, 31.25 µs, and $m = 1.25$ V")],
      ], plot({ h: 320, x: [0, 1.12], y: [0, 3000], xaxis: "bottom", xticks: [[0, "0"], [0.5, "50%"], [1, "100%"]], yticks: [[1200, "1200"], [2400, "2400"]], xlabel: "$D$", ylabel: "turns per minute", pad: { l: 74, r: 50, t: 34, b: 42 }, curves: [{ f: (d) => 2400 * d, x: [0, 1], cls: "s0", n: 2 }], dots: [[0.625, 1500, "f3 s3"]], labels: [[0.6, 1560, "1500", "br", "c3"]] }), { gap: 9, labelw: 124 }),

      practice(P2, "Practice: a PWM circuit without a data sheet", "The data sheet of a PWM circuit is lost. A technician puts 1 V on its input and measures pulses of 30 µs. With −2 V, the pulses are 15 µs wide. With 0 V, the output is on for half of the time. Find the switching frequency, and the highest input voltage that the circuit can use. What does the output look like for an input of 6 V?", [
        ["Constant", "\\cT{k_w} = \\dfrac{\\text{change of } \\cT{\\tau}}{\\text{change of } m} = \\dfrac{30 - 15}{1 - (-2)} = \\cT{5} \\text{ µs/V}"],
        ["Rest width", "\\cT{\\tau_0} = \\cT{\\tau} - \\cT{k_w}m = 30 - 5 \\times 1 = \\cT{25} \\text{ µs}"],
        ["Slot", "\\cT{T_s} = 2\\cT{\\tau_0} = \\cT{50} \\text{ µs}, \\quad 1/\\cT{T_s} = \\cT{20} \\text{ kHz}"],
        ["Limit", "25 + 5m \\le 50 \\;\\Rightarrow\\; m \\le \\cH{5} \\text{ V}", "m = 6 \\text{ V:} \\;\\; 25 + 5 \\times 6 = 55 \\text{ µs} > \\cT{T_s}"],
        ["ans", T("20 kHz and 5 V. At 6 V it saturates: the output is always on.")],
      ], plot({ h: 270, x: [-3.4, 3.4], y: [0, 48], xaxis: "bottom", xticks: [[-2, "−2"], [1, "1"]], yticks: [15, 30], xlabel: "input (V)", ylabel: "width (µs)", pad: { l: 44, r: 116, t: 34, b: 42 }, dots: [[-2, 15, "f0 s0"], [1, 30, "f0 s0"]] }), { gap: 9 }),

      practice(P2, "Practice: an oven with PWM", "A PWM switch connects an oven with a heating resistor of 15 Ω to 60 V. The oven needs 84 W. Find the duty cycle, the average voltage and the RMS voltage. An apprentice calculates the power from the average voltage. Which power does this give, and why is it wrong?", [
        ["Variables", T("$A = 60$ V, $R = 15$ Ω, $P = 84$ W")],
        ["Duty cycle", "\\cH{P} = \\cT{D}\\cH{A}^2/R, \\quad \\cT{D} = 84 \\times 15/60^2 = \\cT{0.35}"],
        ["Average", "\\cH{V_{\\text{avg}}} = \\cT{D}\\cH{A} = 0.35 \\times 60 = \\cH{21} \\text{ V}"],
        ["RMS value", "\\cH{V_{\\text{rms}}} = \\cH{A}\\sqrt{\\cT{D}} = 60\\sqrt{0.35} = \\cH{35.5} \\text{ V}"],
        ["Apprentice", "\\cH{V_{\\text{avg}}}^2/R = 21^2/15 = 29.4 \\text{ W}"],
        ["ans", T("35%, 21 V, 35.5 V. Power follows the square of the voltage, so it needs the RMS value.")],
      ], plot({ h: 250, x: [0, 3], y: [0, 82], xticks: [], yticks: [0, 60], grid: false, xlabel: "$t$", ylabel: "voltage of the oven (V)", pad: { l: 44, r: 50, t: 34, b: 14 }, curves: [pulses(range(0, 2, 1).map((i) => [i, i + 0.5, 60]), "0", { x: [0, 1.4], fill: null })], labels: [[1.62, 30, "width: unknown", "l", "dim"]] }), { labelw: 136, gap: 9 }),

      practice(P2, "Practice: a solar inverter", "The switches of a solar inverter give +400 V or −400 V. Its comparator uses a triangle from −10 V to 10 V at 10 kHz. Behind the filter, the inverter must give 230 V RMS at 50 Hz. Which amplitude does the 50 Hz message need? Between which values does the duty cycle move? How many pulses are in one period? What is the highest RMS voltage without saturation?", [
        ["Variables", T("$V_c = 10$ V, $10\\,000/50 = 200$ pulses")],
        ["Amplitude", rule("\\text{output amplitude} = A\\,A_m/V_c"), "A_m = \\dfrac{\\sqrt{2} \\times 230 \\times 10}{400} = 8.13 \\text{ V}"],
        ["Duty cycle", "\\cT{D} = 0.5 \\pm A_m/(2\\cH{V_c}) = 0.5 \\pm 8.13/20"],
        ["Highest", "A_m = \\cH{V_c} \\;\\Rightarrow\\; \\cH{A}/\\sqrt{2} = 400/\\sqrt{2} = \\cH{283} \\text{ V}"],
        ["ans", T("8.13 V, a duty cycle from 9% to 91%, 200 pulses, and 283 V")],
      ], [W("chain", { w: FW, h: 80, blocks: [["Switches", "", ""], ["Filter", "", ""]] }), mini(180, { x: [0, 40], y: [-1.3, 1.8], curves: [{ f: (t) => sin(TAU * t / 20), cls: "s0" }], labels: [[0.5, 1.9, "output of the filter, 50 Hz", "tl"]] })], { gap: 7 }),

      practice(P2, "Practice: two proposals for a pump", "A DC pump in a water works needs 36 V and 25 A at low speed, but the supply has 48 V. One engineer proposes a transistor in series that works as a variable resistor. The other proposes a transistor that switches 16 000 times per second and has 4 mΩ when it is on. Calculate the loss in the transistor for both. Which one do you choose? Give two more reasons.", [
        ["Resistor", "\\cH{P} = (48 - 36) \\times 25 = \\cH{300} \\text{ W}"],
        ["Switch", "\\cT{D} = 36/48 = \\cT{0.75}, \\quad \\cH{P} = \\cT{D}\\,RI^2", "\\cH{P} = 0.75 \\times 0.004 \\times 25^2 = \\cH{1.9} \\text{ W}"],
        ["Reasons", T("A microcontroller makes PWM with a timer alone. The coil of the motor filters the pulses.")],
        ["ans", T("The switch: 1.9 W, not 300 W")],
      ], W("fnplot", { w: FW, h: 250, x: [0, 4], y: [0, 60], xaxis: "bottom", xticks: [[1, "supply"], [3, "pump"]], yticks: [36, 48], grid: false, ylabel: "voltage (V)", pad: { l: 44, r: 30, t: 40, b: 42 }, curves: [pulses([[0.5, 1.5, 48]], "0", { x: [0.4999, 1.5001] }), pulses([[2.5, 3.5, 36]], "0", { x: [2.4999, 3.5001] })] }), { gap: 14 }),

      /* ---------------- 3. Pulse position modulation ---------------- */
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

      concept(P3, "From PWM to PPM and back", DEF([
        ["1", 1, "PWM from a sawtooth comparator", "Each pulse starts with its slot. The end of the pulse carries the message."],
        ["2", 0, "The ends of the pulses", "A high-pass filter gives a spike at each edge. A diode keeps only the spikes at the ends."],
        ["3", 4, "PPM", "Each spike starts a short pulse of a fixed width."],
        ["4", 3, "PWM again, in the receiver", "The clock starts each pulse, and the PPM pulse ends it. A low-pass filter gives the message."],
      ], { rowh: 118, gap: 12 }), (() => {
        const ax = { xticks: noTicks(0, 8, 1), grid: true, pad: { l: 10, r: 40, t: 16, b: 4 } }, spike = (list, s, cls) => ({ f: (t) => { let v = 0; for (const e of list) if (t >= e && t < e + 0.4) v += s * exp(-(t - e) / 0.045); return v; }, x: [0, 7.999], cls, n: 3000 });
        const ends = pwmList.map((p) => p[1]);
        return [
          mini(122, Object.assign({ y: [0, 1.4], curves: [pulses(pwmList, 1)] }, ax)),
          mini(122, Object.assign({ y: [-1.15, 1.15], curves: [spike(slots, 1, "sd pl-thin"), spike(ends, -1, "s0")] }, ax)),
          mini(122, Object.assign({ y: [0, 1.4], curves: [pulses(ppmList, 4)] }, ax)),
          mini(122, Object.assign({ y: [0, 1.4], curves: [pulses(pwmList, 3), dashed((t) => 0.5 + 0.42 * msg(t), { cls: "s0 pl-dash" })] }, ax)),
        ];
      })()),

      concept(P3, "Noise moves an edge only a little", [
        T("The receiver decides at the level $A/2$ if a pulse is there. So only the noise at the edge counts."),
        FL([
          ["Slope", T("The edge rises by $A$ in the rise time $t_r$:"), "\\text{slope} = \\cH{A}/\\cT{t_r}"],
          ["Shift", T("A noise voltage $v_n$ moves the edge by"), "\\cS{\\Delta t} = \\dfrac{\\cH{v_n}}{\\text{slope}} = \\dfrac{\\cH{v_n}\\,\\cT{t_r}}{\\cH{A}}"],
          ["Message", T("In PPM, 1 V of the message is a shift of $k_t$:")],
        ], { labelw: 104, gap: 11, frag: false }),
        KEY("\\text{error of } m = \\dfrac{\\cS{\\Delta t}}{\\cS{k_t}} = \\dfrac{\\cH{v_n}\\,\\cT{t_r}}{\\cH{A}\\,\\cS{k_t}}", { tone: "ans" }),
        T("Steep edges make the error small, but they need a wide channel: less noise for more bandwidth."),
      ], [
        plot({ h: 380, x: [0, 4], y: [0, 1.4], xticks: [[1, ""], [3, ""]], yticks: [[0.5, "$A/2$"], [1, "$A$"]], grid: false, xlabel: "$t$", ylabel: "one edge", pad: { l: 64, r: 50, t: 34, b: 46 },
          curves: [{ f: (t) => Math.max(0, Math.min(1, (t - 1) / 2)), cls: "s0", n: 1200 }, { f: (t) => Math.max(0.22, Math.min(1.22, 0.22 + (t - 1) / 2)), cls: "s2 pl-dash", n: 1200 }], hlines: [[0.5, "sd pl-dash"]],
          rises: [[3.6, 1, 1.22, 2, ""]], spans: [[1.56, 2, 0.5, 4, ""], [1, 3, 0.06, 1, ""]], labels: [[1.5, 0.52, "$\\Delta t$", "br", "c4"], [3.5, 1.24, "$v_n$", "br", "c2"], [2.3, 0.08, "$t_r$", "b", "c1"]] }),
        T("Black: the clean edge. Orange: the same edge with the noise voltage $v_n$ added."),
      ]),

      example(P3, "Example: the voltage from the position", "A PPM pulse stands at <b class='c4'>30 µs</b> for <b>0 V</b>, and at <b class='c4'>48 µs</b> for <b>3 V</b>. The message is at most ±4 V. Two pulses arrive at <b class='c4'>42 µs</b> and <b class='c4'>60 µs</b>.", "$m$. Does it saturate?", [
        ["Variables", T("$t_0 = 30$ µs, $m_{\\max} = 4$ V")],
        ["Equation", "\\cS{t_p} = \\cS{t_0} + \\cS{k_t}m \\;\\Rightarrow\\; m = (\\cS{t_p} - \\cS{t_0})/\\cS{k_t}"],
        ["Constant", "\\cS{k_t} = \\dfrac{\\text{change of } \\cS{t_p}}{\\text{change of } m} = \\dfrac{48 - 30}{3 - 0} = \\cS{6} \\text{ µs/V}"],
        ["42 µs", "m = (42 - 30)/6 = 2 \\text{ V}"],
        ["60 µs", "m = (60 - 30)/6 = 5 \\text{ V} > 4 \\text{ V}"],
        ["ans", T("2 V. The second pulse is outside the range: saturation. Its value is not reliable.")],
      ], plot({ h: 330, x: [-5, 6], y: [0, 74], xaxis: "bottom", xticks: [[-4, "−4"], [0, "0"], [2, "2"], [4, "4"]], yticks: [30, 42, 60], xlabel: "$m$ (V)", ylabel: "$t_p$ (µs)", pad: { l: 44, r: 88, t: 34, b: 42 }, curves: [{ f: (m) => 30 + 6 * m, x: [-4, 4], n: 2, cls: "s4" }, dashed((m) => 30 + 6 * m, { x: [4, 5.6], n: 2 })], dots: [[2, 42, "f3 s3"], [5, 60, "fb s4"]] }), { gap: 11, show: [[0, 5]] }),

      selfStudy(example(P3, "Example: fit the pulses into the slot", "<b class='c1'>8000 slots</b> per second, pulses of <b class='c1'>5 µs</b>, <b class='c1'>10 µs</b> free at both ends of the slot, a message of <b>±2.5 V</b>", "$t_0$, $k_t$, and $t_p$ for −1.2 V", [
        ["Slot", "\\cT{T_s} = 1/8000 = \\cT{125} \\text{ µs}"],
        ["Limits", T("Earliest start: 10 µs. Latest start: $125 - 10 - 5 = 110$ µs")],
        ["Middle", "\\cS{t_0} = \\dfrac{10 + 110}{2} = \\cS{60} \\text{ µs}"],
        ["Constant", "\\cS{k_t} = \\dfrac{\\text{largest shift}}{m_{\\max}} = \\dfrac{110 - 60}{2.5} = \\cS{20} \\text{ µs/V}"],
        ["Position", "\\cS{t_p} = \\cS{t_0} + \\cS{k_t}m = 60 + 20 \\times (-1.2) = \\cS{36} \\text{ µs}"],
        ["ans", T("60 µs, 20 µs/V and 36 µs")],
      ], plot({ h: 270, x: [0, 125], y: [0, 1.7], xaxis: "bottom", xticks: [10, 60, 110], yticks: [], grid: false, xlabel: "$t$ (µs)", ylabel: "one slot", pad: { l: 14, r: 88, t: 34, b: 42 }, curves: [pulses([[60, 65, 1]], 4, { x: [0, 124.9] }), Object.assign(pulses([[10, 15, 1], [110, 115, 1]], 4, { x: [0, 124.9] }), { fill: null, cls: "s4 pl-dash pl-thin" })], vlines: [[125, "s1"]], labels: [[3, 1.06, "−2.5 V", "bl", "c4"], [62, 1.06, "0 V", "b", "c4"], [108, 1.06, "2.5 V", "b", "c4"]] }), { gap: 15, show: [[0, 4]] })),

      practice(P3, "Practice: a sensor on a high-voltage line", "A sensor on a 115 kV line sends its current through an optical fibre with PPM. In a test, 400 A gives a pulse at 56 µs after the start of the slot, and −600 A gives a pulse at 16 µs. The sensor is linear up to ±1000 A. Where is the pulse for 0 A? Which current belongs to 24 µs? During a fault, the pulse comes at 84 µs. Can the operator trust this value?", [
        ["Constant", "\\cS{k_t} = \\dfrac{\\text{change of } \\cS{t_p}}{\\text{change of } m} = \\dfrac{56 - 16}{400 + 600} = \\cS{0.04} \\text{ µs/A}"],
        ["Rest", "\\cS{t_0} = \\cS{t_p} - \\cS{k_t}m = 56 - 0.04 \\times 400 = \\cS{40} \\text{ µs}"],
        ["24 µs", "m = \\dfrac{\\cS{t_p} - \\cS{t_0}}{\\cS{k_t}} = \\dfrac{24 - 40}{0.04} = {-}400 \\text{ A}"],
        ["84 µs", "m = \\dfrac{84 - 40}{0.04} = 1100 \\text{ A} > 1000 \\text{ A}"],
        ["ans", T("40 µs, −400 A. No: above 1000 A the sensor saturates.")],
      ], mini(230, { x: [0, 100], y: [0, 1.6], xaxis: "bottom", pad: { l: 10, r: 60, t: 34, b: 42 }, xticks: [0, 16, 56, 100], xlabel: "µs", curves: [pulses([[16, 19, 1], [56, 59, 1]], "0", { x: [0, 99.9] })], labels: [[17.5, 1.05, "−600 A", "b"], [57.5, 1.05, "400 A", "b"]] }), { gap: 10, labelw: 100 }),

      practice(P3, "Practice: three pulses and a late clock", "A PPM receiver uses slots of 100 µs. The rest position is in the middle of the slot, and 1 V moves the pulse by 8 µs. Three pulses arrive 62 µs, 134 µs and 282 µs after the start of the first slot. Which voltages were sent? On another day, the clock of the receiver is 4 µs late. Which voltages does it show then? What can the transmitter add to prevent this error?", [
        ["Positions", "\\cS{62}, \\;\\; 134 - 100 = \\cS{34}, \\;\\; 282 - 200 = \\cS{82} \\text{ µs}"],
        ["Equation", "m = (\\cS{t_p} - \\cS{t_0})/\\cS{k_t} = (\\cS{t_p} - 50)/8"],
        ["Voltages", "12/8 = 1.5, \\quad {-}16/8 = -2, \\quad 32/8 = 4 \\text{ V}"],
        ["Late clock", T("Each position seems 4 µs shorter:"), "{-}4/8 = -0.5 \\text{ V}: \\quad 1, \\;\\; {-}2.5, \\;\\; 3.5 \\text{ V}"],
        ["ans", T("1.5, −2, 4 V. Late: 0.5 V less.<br>Send a known pulse regularly.")],
      ], mini(230, { x: [0, 300], y: [0, 1.6], xaxis: "bottom", pad: { l: 10, r: 60, t: 34, b: 42 }, xticks: [0, 100, 200, 300], grid: true, xlabel: "µs", curves: [pulses([62, 134, 282].map((x) => [x, x + 5, 1]), "0", { x: [0, 299.9] })] }), { gap: 13 }),

      practice(P3, "Practice: PAM or PPM on the same cable", "A cable adds noise of up to 100 mV to pulses of 5 V. The edges of the pulses rise in 0.5 µs. A PAM system changes the height by 1 V for each volt of the message. A PPM system moves the pulse by 10 µs for each volt. How large is the error of the message in both systems? By how many decibels is PPM better, and what is the price of this?", [
        ["PAM", "\\text{error} = \\dfrac{\\cH{v_n}}{\\cH{k_a}} = \\dfrac{0.1}{1} = \\cH{0.1} \\text{ V}"],
        ["Edge", "\\cS{\\Delta t} = \\dfrac{\\cH{v_n}\\,\\cT{t_r}}{\\cH{A}} = \\dfrac{0.1 \\times 0.5}{5} = \\cS{0.01} \\text{ µs}"],
        ["PPM", "\\text{error} = \\dfrac{\\cS{\\Delta t}}{\\cS{k_t}} = \\dfrac{0.01}{10} = \\cH{0.001} \\text{ V}"],
        ["Compare", "20\\log_{10}\\dfrac{0.1}{0.001} = \\cR{40} \\text{ dB}"],
        ["ans", T("100 mV and 1 mV: 40 dB better. Price: a wide channel and a clock")],
      ], mini(240, { x: [0, 8], y: [-0.3, 1.7], pad: { l: 10, r: 40, t: 34, b: 10 }, curves: [{ f: (t) => { const u = t % 4, r = (a) => Math.max(0, Math.min(1, (u - a) / 0.3)); return r(0.8) - r(2) + 0.035 * noise(t); }, x: [0, 7.9], cls: "s0 pl-thin", n: 800 }], labels: [[0.15, 1.98, "pulses at the receiver", "tl"]] }), { gap: 9 }),

      /* ---------------- 4. Choosing a modulation ---------------- */
      divider(P4, { y: [-1.2, 1.2], curves: [{ f: (t) => (t < 4 ? (0.65 + 0.35 * sin(TAU * t / 4)) * cos(TAU * 3 * t) : 0), x: [0, 4], cls: "s2", n: 1600 }, pulses([[4.4, 5.2, 0.9], [5.4, 6.3, 0.9], [6.4, 6.9, 0.9], [7.4, 7.6, 0.9]], 1, { x: [4.2, 7.99] })] }),

      { kind: "concept", part: P4, title: "PAM, PWM and PPM compared",
        blocks: [TB(["", "PAM", "PWM", "PPM"], [
          ["Message", "in the height", "in the width", "in the position"],
          ["Strengths", "Simple, with the narrowest channel of the three", "Little noise. A switch makes it with almost no loss.", "Little noise. Short, equal pulses need little energy."],
          ["Limits", "All noise at the pulse goes into the message.", "Wide channel, and the power is not constant", "Wide channel, and the receiver needs an exact clock"],
          ["Receiver", "A filter", "A filter, or the load itself", "A clock and a filter"],
          ["Uses", "Input of a converter, short lines with many signals", "Speed of motors, inverters, light, heating", "Infrared and optical links, transponders of aircraft"],
        ], { full: true, widths: [130, 330, 330, 330] }),
        T("Choose PAM when the samples go only a short way. Choose PWM when the pulses control power. Choose PPM when the transmitter has little energy.")] },

      { kind: "concept", part: P4, title: "AM, FM, PM and PWM compared",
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

      example(P4, "Example: the light in a greenhouse", "A microcontroller must set LED lamps of <b class='c2'>100 W</b> between <b>10%</b> and <b>100%</b>. Its outputs give only 0 V or 5 V.", "AM, FM, PM or PWM? Two reasons", [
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

      practice(P4, "Practice: three jobs for pulses", "Choose PAM, PWM or PPM for each job, and give the reason. (a) A sensor on a rotating shaft has a small battery, and it sends its values with flashes of infrared light. (b) A controller sets the speed of a fan in a control cabinet. (c) One analog-to-digital converter on a circuit board reads eight sensors, one after the other.", [
        ["", T("PPM: all flashes are short and equal, so the battery lasts long. Other light changes the height of a flash, but not its time.")],
        ["", T("PWM: the switch loses little power, and the motor needs only the average voltage.")],
        ["", T("PAM: the way is only some centimetres, so there is little noise. The converter needs the height.")],
      ], [
        W("chain", { w: FW, h: 104, blocks: [["Sensor", "", ""], ["Light", "", ""]] }),
        W("chain", { w: FW, h: 104, blocks: [["Controller", "", ""], ["Fan", "", ""]] }),
        W("chain", { w: FW, h: 104, blocks: [["8 sensors", "", ""], ["Converter", "", ""]] }),
      ], { labelw: 0, letters: true, rowh: 104, gap: 8 }),

      practice(P4, "Practice: four systems, four modulations", "Choose AM, FM, PM or PWM for each system, and give two reasons for each choice: (a) the voice radio of an airport, where two aircraft on one frequency must both be heard, (b) a wireless microphone in a factory with many motors, (c) the heater of a railway switch that needs 20% to 100% of its power, (d) a satellite that sends bits and has little electric power.", [
        ["", T("AM: the two signals add, so both are heard. The receiver is simple, and the band is narrow.")],
        ["", T("FM: the receiver ignores the noise in the amplitude. The wide band gives a good sound.")],
        ["", T("PWM: the switch loses almost no power. The heater takes the average, so no filter is needed.")],
        ["", T("PM: with a constant amplitude, the amplifier is efficient. A step of the phase carries a bit exactly.")],
      ], [["2 aircraft", "Tower"], ["Microphone", "Receiver"], ["Controller", "Heater"], ["Satellite", "Ground"]].map((b) => W("chain", { w: FW, h: 78, blocks: b.map((x) => [x, "", ""]) })), { labelw: 0, letters: true, rowh: 78, gap: 8 }),

      /* ---------------- 5. Pulse code modulation ---------------- */
      divider(P5, { y: [-0.2, 1.3], xaxis: "bottom", curves: [pulses([[0, 1, 1], [2, 4, 1], [5, 6, 1], [7, 7.99, 1]], 3)], labels: [1, 0, 1, 1, 0, 1, 0, 1].map((b, k) => [k + 0.5, 1.05, String(b), "b"]) }),

      { kind: "concept", part: P5, title: "The PCM system",
        blocks: [
          T("<b>Pulse code modulation</b> (PCM) sends each sample as a group of bits. The transmitter:"),
          W("chain", { w: 1120, h: 146, blocks: [["Low-pass filter", "stops everything<br>above $f_s/2$", ""], ["Sample, hold", "$f_s$ samples<br>per second", ""], ["Quantizer", "the nearest<br>of $L$ levels", ""], ["Encoder", "the level number<br>as $n$ bits", ""], ["Line coder", "the bits as<br>pulses in a row", ""]] }),
          T("The receiver:"),
          W("chain", { w: 1120, h: 146, blocks: [["Decision", "0 or 1, once<br>in each bit", ""], ["Decoder", "$n$ bits give<br>one level", ""], ["Hold", "one step for<br>each sample", ""], ["Low-pass filter", "a smooth<br>message", ""]] }),
          T("Only the decision between 0 and 1 must be right. Repeaters on the way make the same decision and send new pulses, so the noise does not add up along the line."),
        ] },

      { kind: "visual", part: P5, title: "From samples to a bit stream",
        blocks: [
          T("Top: a message, its samples on the nearest levels, and the number of each level as bits. Bottom: the same bits, one after the other, as pulses. On the website, the slider changes the number of bits."),
          W("pcmStream", { n: 3 }),
        ] },

      concept(P5, "The bit rate and the smallest bandwidth", [
        FL([
          ["Bit", T("The $n$ bits of a sample must fit into one slot:"), "\\cT{T_b} = \\cT{T_s}/\\cH{n}"],
          ["Rate", "\\cT{R_b} = \\dfrac{1}{\\cT{T_b}} = \\dfrac{\\cH{n}}{\\cT{T_s}} = \\cH{n}\\cT{f_s}"],
          ["Fastest", T("The bits 1 0 1 0 change most often. One cycle takes two bits, so it has the frequency"), "\\dfrac{1}{2\\cT{T_b}} = \\dfrac{\\cT{R_b}}{2}"],
        ], { labelw: 88, gap: 12, frag: false }),
        KEY("\\cT{R_b} = \\cH{n}\\cT{f_s}, \\qquad \\cT{B_{\\min}} = \\dfrac{\\cT{R_b}}{2}", { tone: "ans" }),
        T("$R_b$: bit rate. $B_{\\min}$: smallest bandwidth in <b>baseband</b>, without a carrier. Rectangular pulses take more, about $R_b$: their spectrum has its first zero at $1/T_b$."), SP(2),
      ], [
        plot({ h: 226, x: [0, 4], y: [0, 1.9], xticks: [[0, "0"], [1, "$T_b$"], [4, "$T_s$"]], yticks: [], xlabel: "$t$", ylabel: "one sample, $n = 4$", pad: { l: 14, r: 50, t: 34, b: 42 }, curves: [pulses([[0, 1, 1], [2, 4, 1]], 1, { x: [0, 3.999] })], labels: [1, 0, 1, 1].map((b, k) => [k + 0.5, 1.05, "<b>" + b + "</b>", "b"]) }),
        plot({ h: 226, x: [0, 4], y: [-0.35, 1.9], xticks: [], yticks: [], grid: false, xlabel: "$t$", ylabel: "the fastest bits", pad: { l: 14, r: 50, t: 34, b: 8 }, curves: [pulses([[0, 1, 1], [2, 3, 1]], 1, { x: [0, 3.999], cls: "s1 pl-thin" }), { f: (t) => 0.5 + 0.62 * sin(PI * t), cls: "s0" }], spans: [[0.5, 2.5, 1.3, 1, "$2T_b$"]] }),
      ]),

      concept(P5, "How many bits does a message need?", [
        T("A meter can also send one of a fixed set of messages."),
        DEF([
          ["1", 2, "1 bit: 2 messages", "0 or 1"],
          ["2", 2, "2 bits: $2 \\times 2 = 4$ messages", "00, 01, 10, 11"],
          ["$n$", 2, "$n$ bits: $2^n$ messages", "Each further bit doubles the number."],
        ], { gap: 10 }),
        KEY("M = 2^{\\,\\cH{n}} \\;\\;\\to\\;\\; \\cH{n} = \\log_2 M = \\dfrac{\\log_{10} M}{\\log_{10} 2}", { tone: "ans" }),
        T("Round up to a whole number. For 100 messages, $\\log_2 100 = 6.64$, so 7 bits: $2^6 = 64$ is too few, and $2^7 = 128$ is enough."),
      ], [
        plot({ h: 370, x: [0, 7.6], y: [0, 142], xaxis: "bottom", xticks: [1, 2, 3, 4, 5, 6, 7], yticks: [[16, "16"], [32, "32"], [64, "64"], [100, "100"], [128, "128"]], xlabel: "bits $n$", ylabel: "messages $2^n$", pad: { l: 58, r: 84, t: 34, b: 42 }, curves: [dashed(() => 100, { n: 2 })], stems: [{ x: [1, 2, 3, 4, 5, 6, 7], y: [2, 4, 8, 16, 32, 64, 128], cls: "2" }] }),
      ]),

      example(P5, "Example: one of 64 messages", "A source sends one of <b class='c2'>64</b> messages every <b class='c1'>3 ms</b>.", "$R_b$, and the band with two kinds of pulses", [
        ["Bits", "\\cH{n} = \\log_2 64 = \\cH{6}, \\;\\text{ because }\\; 2^6 = 64"],
        ["Bit rate", T("6 bits in 0.003 s:"), "\\cT{R_b} = 6/0.003 = \\cT{2000} \\text{ b/s}"],
        ["Rectangular", T("The first zero is at $1/T_b = R_b$: 2 kHz.")],
        ["Smallest", "\\cT{B_{\\min}} = \\cT{R_b}/2 = \\cT{1} \\text{ kHz}"],
        ["ans", T("2000 b/s. 2 kHz with rectangular pulses, and never less than 1 kHz")],
      ], plot({ h: 300, x: [0, 3.4], y: [-0.4, 1.75], xticks: [0, 1, 2, 3], yticks: [], xlabel: "$t$ (ms)", ylabel: "one message: 6 bits", pad: { l: 24, r: 88, t: 34, b: 42 }, curves: [{ f: (t) => ([1, 0, 1, 1, 0, 1][Math.floor(t * 2)] || 0), cls: "s0", n: 2400 }],
        labels: ["1", "0", "1", "1", "0", "1"].map((b, k) => [k * 0.5 + 0.25, 1.08, b, "b", "c1"]), spans: [[1, 1.5, 0.45, 1, "$T_b$"]] }), { labelw: 140, gap: 15 }),

      concept(P5, "More bits: better quality, wider channel", [
        DEF([
          ["+1", 0, "One more bit for each sample", "The steps are half as large, so the SQNR (signal-to-quantization-noise ratio) rises by 6 dB. The smallest bandwidth grows by $f_s/2$."],
          ["+", 3, "Strengths of PCM", "Noise does not add up. Bits are easy to store, to check, to encrypt and to mix with other data."],
          ["−", 2, "Limits of PCM", "Speech ends at 3.4 kHz, but PCM with 8 bits needs 32 kHz. Both ends need the same clock."],
        ], { gap: 12 }),
        T("Choose PCM for long links, for storage and for data. An analog signal is enough for one short, simple link."),
      ], [
        plot({ h: 370, x: [0, 72], y: [0, 116], xaxis: "bottom", xticks: [16, 32, 48, 64], yticks: [[25.8, "26"], [49.9, "50"], [74, "74"], [98.1, "98"]], xlabel: "kHz", ylabel: "SQNR (dB)", pad: { l: 48, r: 66, t: 34, b: 42 }, curves: [dashed((b) => 1.76 + 6.02 * b / 4, { n: 2 })], dots: [4, 8, 12, 16].map((n) => [4 * n, 1.76 + 6.02 * n, "f3 s3"]), labels: [4, 8, 12, 16].map((n) => [4 * n + 2, 1.76 + 6.02 * n - 2, "$n = " + n + "$", "tl", "c3"]).map((l, j) => (j === 3 ? [61, 98, l[2], "br", "c3"] : l)) }),
        T("SQNR $= 1.76 + 6.02n$ dB for a sine that fills the range, against $B_{\\min} = nf_s/2$ with $f_s = 8$ kSa/s"), SP(2),
      ]),

      example(P5, "Example: a PCM system from its levels", "A PCM system takes <b class='c1'>12 000</b> samples per second and has <b class='c2'>512</b> levels.", "$R_b$, $B_{\\min}$, the highest $W$, the SQNR", [
        ["Bits", "\\cH{L} = 2^{\\,\\cH{n}} = 512 \\;\\Rightarrow\\; \\cH{n = 9}"],
        ["Bit rate", "\\cT{R_b} = \\cH{n}\\cT{f_s} = 9 \\times 12\\,000 = \\cT{108\\,000} \\text{ b/s}"],
        ["Bandwidth", "\\cT{B_{\\min}} = \\cT{R_b}/2 = \\cT{54} \\text{ kHz}"],
        ["Message", T("$W$: highest frequency of the message"), "\\cT{f_s} > 2\\cT{W} \\;\\Rightarrow\\; \\cT{W} < 12\\,000/2 = \\cT{6} \\text{ kHz}"],
        ["SQNR", rule("1.76 + 6.02n, \\;\\text{sine in the full range}"), "1.76 + 6.02 \\times 9 = \\cR{55.9} \\text{ dB}"],
        ["ans", T("108 kb/s, 54 kHz, a message below 6 kHz, and 55.9 dB")],
      ], W("fnplot", { w: FW, h: 300, x: [0, 4], y: [0, 66], xaxis: "bottom", xticks: [[1, "$W$"], [3, "$B_{\\min}$"]], yticks: [6, 54], grid: false, ylabel: "kHz", pad: { l: 44, r: 30, t: 40, b: 42 }, curves: [pulses([[0.5, 1.5, 6]], 1, { x: [0.4999, 1.5001] }), pulses([[2.5, 3.5, 54]], 1, { x: [2.4999, 3.5001] })] }), { gap: 8, labelw: 132, show: [[0, 4]] }),

      example(P5, "Example: design a PCM link", "The vibration of a turbine has frequencies up to <b class='c1'>10 kHz</b>. $f_s$ is <b class='c1'>20%</b> above the Nyquist rate. The SQNR must reach <b class='c3'>65 dB</b>.", "$f_s$, $n$, $R_b$ and $B_{\\min}$", [
        ["Sampling", T("The Nyquist rate is $2W = 20$ kSa/s:"), "\\cT{f_s} = 1.2 \\times 2\\cT{W} = 1.2 \\times 20 = \\cT{24} \\text{ kSa/s}"],
        ["Bits", "1.76 + 6.02\\,\\cH{n} \\ge \\cR{65}", "\\cH{n} \\ge (65 - 1.76)/6.02 = 10.5 \\;\\Rightarrow\\; \\cH{n = 11}"],
        ["Bit rate", "\\cT{R_b} = \\cH{n}\\cT{f_s} = 11 \\times 24 = \\cT{264} \\text{ kb/s}"],
        ["Bandwidth", "\\cT{B_{\\min}} = \\cT{R_b}/2 = \\cT{132} \\text{ kHz}"],
        ["ans", T("24 kSa/s, 11 bits (68.0 dB), 264 kb/s and 132 kHz")],
      ], [W("chain", { w: FW, h: 80, blocks: [["Turbine", "", ""], ["PCM", "", ""]] }), mini(230, { x: [0, 8], y: [-1.2, 1.5], curves: [{ f: (t) => 0.55 * sin(TAU * 0.6 * t) + 0.3 * sin(TAU * 1.9 * t + 1) + 0.2 * sin(TAU * 4.3 * t), cls: "s0", n: 1400 }], labels: [[0.2, 1.6, "vibration", "tl"]] })], { gap: 14, labelw: 132 }),

      example(P5, "Example: speech in frames", "The first coder of 2G mobile phones (GSM) cuts speech into frames of <b class='c1'>20 ms</b>. It sends <b class='c2'>260 bits</b> for each frame. Its input is <b class='c1'>8 kSa/s</b> with <b class='c2'>13 bits</b>.", "both bit rates", [
        ["Variables", T("260 bits in 0.02 s, $n = 13$, $f_s = 8$ kSa/s")],
        ["Equation", "\\text{output: } \\cT{R_b} = \\dfrac{\\text{bits of a frame}}{\\text{time of a frame}}", "\\text{input: } \\cT{R_b} = \\cH{n}\\cT{f_s}"],
        ["Substitute", "\\cT{R_b} = 260/0.02, \\qquad \\cT{R_b} = 13 \\times 8000"],
        ["Calculate", "\\cT{13\\,000} \\text{ b/s} \\;\\;\\text{and}\\;\\; \\cT{104\\,000} \\text{ b/s}"],
        ["ans", T("13 kb/s and 104 kb/s. The coder sends only one eighth of the bits.")],
      ], mini(250, { x: [0, 8], y: [-1.2, 1.7], pad: { l: 10, r: 40, t: 34, b: 10 }, curves: [{ f: (t) => (0.35 + 0.55 * abs(sin(0.7 * t))) * (0.6 * sin(TAU * 1.7 * t) + 0.4 * sin(TAU * 4.1 * t + 1)), cls: "s0", n: 1600 }], vlines: [2, 4, 6].map((x) => [x, "s1 pl-dash"]), spans: [[2, 4, 1.15, 1, "20 ms"]], labels: [[0.15, 1.98, "speech", "tl"]] }), { gap: 16 }),

      practice(P5, "Practice: measured values in a digital substation", "In a digital substation, a converter samples 4 currents and 4 voltages 80 times in each cycle of 50 Hz. Each value takes 64 bits. The 8 values of one moment travel in one frame, with 496 further bits for the address, the time and an error check. Find the bit rate and the smallest baseband bandwidth. How many converters can share a network for 60 Mb/s?", [
        ["Sampling", "\\cT{f_s} = 80 \\times 50 = \\cT{4000} \\text{ frames per second}"],
        ["Frame", "8 \\times 64 + 496 = \\cH{1008} \\text{ bits}"],
        ["Bit rate", "\\cT{R_b} = 4000 \\times 1008 = \\cT{4.032} \\text{ Mb/s}"],
        ["Bandwidth", "\\cT{B_{\\min}} = \\cT{R_b}/2 = \\cT{2.016} \\text{ MHz}"],
        ["Network", "60/4.032 = 14.9"],
        ["ans", T("4.03 Mb/s, 2.02 MHz. 14 of them")],
      ], [W("chain", { w: FW, h: 80, blocks: [["Converter", "", ""], ["Network", "", ""]] }), mini(170, { x: [0, 8], y: [-1.2, 1.2], curves: [0, 1, 2].map((k) => ({ f: (t) => sin(TAU * (t / 4 - k / 3)), cls: ["s0", "sd", "sd pl-dash"][k] })) })], { gap: 10, labelw: 132 }),

      practice(P5, "Practice: the voice recorder of a control room", "The voice recorder of a control room stores the calls of 6 operators as PCM with 8 bits per sample. After 8 hours, its memory of 1.3824 GB is full. Which sampling rate does it use, and what is the highest voice frequency that it can record? How long does the memory last with 12 bits per sample? By how many decibels does the SQNR rise?", [
        ["One voice", "\\cT{R_b} = \\dfrac{1.3824 \\times 10^9 \\times 8 \\text{ bits}}{6 \\times 8 \\times 3600 \\text{ s}} = \\cT{64\\,000} \\text{ b/s}"],
        ["Sampling", "\\cT{f_s} = \\cT{R_b}/\\cH{n} = 64\\,000/8 = \\cT{8000} \\text{ Sa/s}"],
        ["Voice", "\\cT{W} < \\cT{f_s}/2 = \\cT{4} \\text{ kHz}"],
        ["12 bits", "8 \\text{ h} \\times 8/12 = \\cT{5.33} \\text{ h}, \\quad 6.02 \\times 4 = \\cR{24} \\text{ dB}"],
        ["ans", T("8 kSa/s, below 4 kHz. With 12 bits: 5 h 20 min, and 24 dB better")],
      ], mini(230, { x: [0, 8], y: [-1.2, 1.7], pad: { l: 10, r: 40, t: 34, b: 10 }, curves: [{ f: (t) => (t < 3.2 || t > 5 ? 1 : 0.03) * (0.35 + 0.55 * abs(sin(0.9 * t))) * (0.6 * sin(TAU * 1.7 * t) + 0.4 * sin(TAU * 4.1 * t + 1)), cls: "s0", n: 1600 }], labels: [[0.15, 1.98, "one voice", "tl"]] }), { gap: 13 }),

      practice(P5, "Practice: an old cable at a dam", "An old cable between a dam and its control room carries frequencies up to 96 kHz. It must send the signal of a vibration sensor, up to 6 kHz, as PCM in baseband. The sampling rate is 1.25 times the Nyquist rate. How many bits can each sample have at most? On a quiet day the vibration is 20 dB weaker than the full range. Is the SQNR still above 45 dB?", [
        ["Sampling", "\\cT{f_s} = 1.25 \\times 2 \\times 6 = \\cT{15} \\text{ kSa/s}"],
        ["Bit rate", "\\cT{B_{\\min}} = \\cT{R_b}/2 \\le 96 \\;\\Rightarrow\\; \\cT{R_b} \\le \\cT{192} \\text{ kb/s}"],
        ["Bits", "\\cH{n} \\le \\cT{R_b}/\\cT{f_s} = 192/15 = 12.8 \\;\\Rightarrow\\; \\cH{n = 12}"],
        ["SQNR", "1.76 + 6.02 \\times 12 = \\cR{74.0} \\text{ dB}", "\\text{quiet: } 74.0 - 20 = \\cR{54.0} \\text{ dB}"],
        ["ans", T("12 bits. Yes: 54.0 dB")],
      ], plot({ h: 260, x: [0, 120], y: [0, 1.5], xaxis: "bottom", xticks: [0, 96], yticks: [], grid: false, xlabel: "$f$ (kHz)", ylabel: "the cable passes", pad: { l: 14, r: 100, t: 34, b: 42 }, curves: [{ f: (f) => (f < 96 ? 1 : 0), cls: "s0", fill: "fd", n: 1600 }] }), { gap: 13 }),

      practice(P5, "Practice: the radio of a repair team", "The digital radio of a repair team cuts speech into frames of 30 ms. The speech coder makes 137 bits for each frame. The error protection adds 79 bits. One radio channel carries 28.8 kb/s. How many calls fit into the channel? How many bits per second are speech, and how many are protection? How many of these channels would one call need as PCM with 64 kb/s?", [
        ["Frame", "137 + 79 = \\cH{216} \\text{ bits in } \\cT{30} \\text{ ms}"],
        ["Bit rate", "\\cT{R_b} = 216/0.03 = \\cT{7200} \\text{ b/s}"],
        ["Calls", "28\\,800/7200 = 4"],
        ["Parts", "137/0.03 = \\cT{4567}, \\quad 79/0.03 = \\cT{2633} \\text{ b/s}"],
        ["PCM", "64/28.8 = 2.2 \\;\\Rightarrow\\; 3 \\text{ channels}"],
        ["ans", T("4 calls. 4567 b/s are speech. PCM would need 3 channels.")],
      ], W("fnplot", { w: FW, h: 230, x: [0, 60], y: [0, 1.9], xaxis: "bottom", xticks: [0, 30, 60], yticks: [], grid: false, xlabel: "$t$ (ms)", ylabel: "two frames", xlabelAnchor: "bl", pad: { l: 14, r: 88, t: 34, b: 42 }, curves: [0, 30].flatMap((a) => [pulses([[a, a + 19, 1]], "0", { x: [a, a + 19.02] }), pulses([[a + 19, a + 30, 1]], "0", { x: [a + 18.98, a + 30], fill: null })]), labels: [[9.5, 0.5, "speech", "c"], [30, 1.08, "protection", "b"], [39.5, 0.5, "speech", "c"]] }), { gap: 10 }),

      /* ---------------- 6. Line codes ---------------- */
      divider(P6, { curves: [{ f: (t) => { const b = [1, 0, -1, 1, 0, 0, -1, 1][Math.min(7, floor(t))]; return b; }, x: [0, 7.999], cls: "s2", n: 2600 }], xticks: noTicks(0, 8, 1), grid: true }),

      (() => {
        // unipolar pulses behind a transformer (a first-order high-pass filter)
        const seq = [1, 1, 0, 1, 1, 1, 1, 0], x = (t) => seq[Math.min(7, floor(t))], N = 1601, out = [];
        for (let k = 0, y = 0, x0 = 0; k < N; k++) { const v = x(k * 8 / (N - 1)); y = 0.9975 * (y + v - x0); x0 = v; out.push(y); }
        const ami = [1, 0, -1, 0, -1, 1, 0, -1];
        return concept(P6, "What a line code must do", DEF([
          ["1", 1, "It must have many edges", "The receiver sets its clock with the edges. In a long time without an edge, it may count wrongly."],
          ["2", 2, "It must have no DC value", "Transformers and capacitors on the line stop DC. Then the pulses sink and lose their shape."],
          ["3", 1, "It must have a narrow band", "A cable makes high frequencies weaker than low ones, so narrow signals go farther."],
          ["4", 3, "It should show errors", "A pulse that breaks the rule of the code tells the receiver that a bit is wrong."],
        ], { rowh: 111, gap: 10 }), [
          mini(114, { y: [-0.15, 1.5], xaxis: "bottom", curves: [{ f: (t) => [1, 0, 1, 1, 1, 1, 1, 0][Math.min(7, floor(t))], x: [0, 7.999], cls: "s1", n: 2600 }], labels: [[4.5, 0.86, "no edge", "t", "c1"]] }),
          mini(114, { y: [-0.9, 1.3], curves: [dashed(x, { x: [0, 7.999], n: 2600 }), { f: (t) => out[Math.min(N - 1, Math.round(t * (N - 1) / 8))], cls: "s2", n: 1601 }] }),
          mini(114, { y: [0, 1.3], xlabel: "$f$", curves: [{ f: (f) => exp(-0.75 * Math.sqrt(f)), cls: "s1", fill: "f1" }], labels: [[2.2, 0.6, "strength behind a cable", "bl", "c1"]] }),
          mini(114, { y: [-1.35, 1.35], curves: [{ f: (t) => ami[Math.min(7, floor(t))], x: [0, 7.999], cls: "s3", n: 2600 }, { f: () => -1, x: [4, 5], n: 2, cls: "s2" }], labels: [[4.9, 0.05, "wrong", "br", "c2"]] }),
        ], { top: [T("A <b>line code</b> is the voltage that carries bits on a cable, in baseband.")] });
      })(),

      concept(P6, "Five line codes for the same bits", [
        T("Each bit lasts $T_b = 1/R_b$. $A$ is the height of the pulses."),
        DEF([
          ["1", 0, "Unipolar NRZ (non-return-to-zero)", "1: $+A$ for the whole bit. 0: 0 V"],
          ["2", 0, "Polar NRZ", "1: $+A$ for the whole bit. 0: $-A$"],
          ["3", 0, "Unipolar RZ (return-to-zero)", "1: $+A$ in the first half only. 0: 0 V"],
          ["4", 0, "AMI (alternate mark inversion), or bipolar", "0: 0 V. Each 1: the opposite sign of the 1 before"],
          ["5", 0, "Manchester", "In the middle of the bit, a 1 rises and a 0 falls."],
        ], { rowh: 82, gap: 8 }),
      ], W("lineRows", { w: FW, bits: "10110001", rows: ["unrz", "pnrz", "urz", "ami", "man"], rowh: 82, gap: 8, top: 41, click: true }),
        { bottom: [T("Manchester is drawn as in Ethernet (IEEE 802.3). On the website, a click on a bit changes it.")] }),

      concept(P6, "The spectra of line codes", DEF([
        ["1", 0, "NRZ: pulses of the width $T_b$", "The first zero is at $1/T_b = R_b$. Most of the power is near 0 Hz, and a transformer stops this part."],
        ["2", 0, "AMI: the signs of the pulses alternate", "Plus and minus cancel, so there is no power at 0 Hz. The band also ends at $R_b$."],
        ["3", 0, "Manchester: pulses of half the width", "The first zero is at $1/(T_b/2) = 2R_b$. Each bit has a plus half and a minus half: no power at 0 Hz."],
      ], { rowh: 134, gap: 14 }), [
        (x) => sinc(x) ** 2, (x) => (sinc(x) * sin(PI * x)) ** 2, (x) => (sinc(x / 2) * sin(PI * x / 2)) ** 2,
      ].map((f, k) => mini(139, { x: [0, 3], y: [0, k ? 0.72 : 1.2], xlabel: "$f$", pad: { l: 10, r: 40, t: 12, b: 41 }, xticks: [[0, "0"], [1, "$R_b$"], [2, "$2R_b$"]], curves: [{ f, cls: "s1", fill: "f1", n: 900 }] })),
        { top: [T("A pulse of the width $\\tau$ has the first zero of its spectrum at $1/\\tau$. This is taken as the bandwidth.")],
          bottom: [T("So Manchester needs two times the band of NRZ and AMI for the same bit rate.")] }),

      concept(P6, "The receiver finds the clock in the edges", [
        T("Two clocks are never exactly equal. Each edge sets the receiver right. Between two edges, it drifts away."),
        FL([
          ["Drift", T("In each bit, the reading time moves by $\\varepsilon T_b$. $\\varepsilon$: relative difference of the clocks")],
          ["Run", T("After $N$ bits without an edge: $N\\varepsilon T_b$")],
          ["Limit", T("The receiver reads in the middle of a bit. It may drift by less than half a bit:"), "N\\varepsilon\\,\\cT{T_b} < \\tfrac{1}{2}\\cT{T_b}"],
        ], { labelw: 76, gap: 13, frag: false }),
        KEY("N < \\dfrac{1}{2\\varepsilon}", { tone: "ans" }),
        T("Manchester has an edge in each bit. AMI has none in a run of 0s, so a pattern with pulses replaces it."),
      ], [
        plot({ h: 224, x: [0, 8], y: [-0.25, 1.75], xaxis: "bottom", xticks: [], yticks: [], xlabel: "$t$", ylabel: "correct reading times", pad: { l: 14, r: 50, t: 34, b: 10 }, curves: [{ f: (t) => (t < 7 ? 0 : 1), x: [0, 7.999], cls: "s0", n: 2600 }], vlines: range(1, 7, 1).map((x) => [x, "pl-grid"]), dots: range(0.5, 6.5, 1).map((x) => [x, 0, "f3 s3"]) }),
        plot({ h: 224, x: [0, 8], y: [-0.25, 1.75], xaxis: "bottom", xticks: [], yticks: [], xlabel: "$t$", ylabel: "a clock that is 9% too slow", pad: { l: 14, r: 50, t: 34, b: 10 }, curves: [{ f: (t) => (t < 7 ? 0 : 1), x: [0, 7.999], cls: "s0", n: 2600 }], vlines: range(1, 7, 1).map((x) => [x, "pl-grid"]), dots: range(0.5, 6.5, 1).map((x) => [x * 1.09, x * 1.09 > 7 ? 1 : 0, "f4 s4"]), labels: [[6.8, 1, "wrong", "r", "c4"]] }),
      ]),

      { kind: "concept", part: P6, title: "Line codes compared",
        blocks: [TB(["Code", "DC value", "Bandwidth", "Edges", "Errors", "Use"], [
          ["Unipolar NRZ", "yes", "$R_b$", "none in long runs", "not seen", "On a circuit board"],
          ["Polar NRZ", "in long runs", "$R_b$", "none in long runs", "not seen", "RS-232 serial ports"],
          ["Unipolar RZ", "yes", "$2R_b$", "in each 1, none in 0s", "not seen", "Fibre and infrared links"],
          ["AMI", "none", "$R_b$", "none in a run of 0s", "seen", "T1 and E1 telephone lines"],
          ["Manchester", "none", "$2R_b$", "one in each bit", "seen", "10 Mb/s Ethernet, field buses"],
        ], { full: true, widths: [185, 150, 138, 267, 130, 250] }),
        T("Choose <b>AMI</b> when the line has transformers and a narrow band. Choose <b>Manchester</b> when the clock must be safe and the band is wide enough. Choose <b>NRZ</b> for short connections. The spectrum of unipolar RZ also has a line at $R_b$, so a narrow filter alone gives the clock.")] },

      example(P6, "Example: an error on an AMI line", "AMI sends the bits <b>1 0 1 1 0 1 0 1</b>. A disturbance removes the pulse of the fourth bit.", "both signals. What does the receiver know?", [
        ["Rule", T("0: 0 V. Each 1 has the opposite sign of the 1 before.")],
        ["Sent", "\\cH{+ \\;\\; 0 \\;\\; - \\;\\; + \\;\\; 0 \\;\\; - \\;\\; 0 \\;\\; +}"],
        ["Received", "\\cH{+ \\;\\; 0 \\;\\; - \\;\\; 0 \\;\\; 0 \\;\\; - \\;\\; 0 \\;\\; +}"],
        ["Test", T("Two negative pulses follow each other. The rule is broken.")],
        ["ans", T("The receiver knows that there is an error, but not in which bit.")],
      ], [
        W("lineRows", { w: FW, bits: "10110101", rows: ["ami"], rowh: 104, top: 40 }),
        W("lineRows", { w: FW, bits: "10100101", rows: [[1, 0, -1, 0, 0, -1, 0, 1]], rowh: 104, top: 40 }),
      ], { gap: 18, show: [[0, 2], [1, 3]] }),

      example(P6, "Example: the longest run without an edge", "A line uses polar NRZ. Each clock may be wrong by <b>±50 ppm</b> (parts per million). Cheap clocks may be wrong by <b>±1%</b>.", "the longest run in both cases", [
        ["Variables", T("One clock is fast, and the other is slow:"), "\\varepsilon = 2 \\times 50 \\times 10^{-6} = 10^{-4}, \\quad \\varepsilon = 2\\%"],
        ["Equation", "N < 1/(2\\varepsilon)"],
        ["Substitute", "N < 1/(2 \\times 10^{-4}), \\quad N < 1/(2 \\times 0.02)"],
        ["Calculate", "N < 5000 \\;\\;\\text{and}\\;\\; N < 25"],
        ["ans", T("5000 bits and 25 bits. A serial port has cheap clocks, so it sends an extra edge for every 8 bits.")],
      ], plot({ h: 300, x: [0, 34], y: [0, 0.75], xaxis: "bottom", xticks: [0, 10, 25], yticks: [[0.5, "½"]], xlabel: "$N$", ylabel: "drift in bits, $\\varepsilon = 2$%", pad: { l: 40, r: 50, t: 34, b: 42 }, curves: [{ f: (n) => 0.02 * n, n: 2, cls: "s4" }], hlines: [[0.5, "sd pl-dash"]], dots: [[25, 0.5, "f4 s4"]] }), { gap: 12, show: [[0, 4]] }),

      (() => {
        const b = "10000110", row = (c, step) => DRAW(W("lineRows", { w: FW, bits: b, rows: [c], rowh: 78, top: 32, blank: true }), W("lineRows", { w: FW, bits: b, rows: [c], rowh: 78, top: 32 }), { step });
        return practice(P6, "Practice: draw three line codes", "A controller sends the bits 1 0 0 0 0 1 1 0 with 1 Mb/s. Draw the signal (a) in polar NRZ, (b) in AMI, and (c) in Manchester code. For each code, find the longest time without an edge. Which code is the safest for the clock of the receiver, and what does it cost?", [
          ["", T("Polar NRZ: a 1 is $+A$, and a 0 is $-A$.<br>The four 0s have no edge: 4 µs.")],
          ["", T("AMI: the 1s are $+A$, $-A$ and $+A$.<br>The four 0s have no edge: 4 µs.")],
          ["", T("Manchester: at most 1 µs, where a 1 and a 0 meet. It is the safest, but it needs 2 MHz and not 1 MHz.")],
        ], [row("pnrz", 1), row("ami", 2), row("man", 3)], { labelw: 0, letters: true, rowh: 110, gap: 8 });
      })(),

      practice(P6, "Practice: an oscilloscope on a telephone line", "An oscilloscope shows the signal of a telephone line that uses AMI. One box of the grid is one bit. Which bits does the receiver read? Where is the rule of AMI broken? Only one bit was changed on the way. Show with two examples that the receiver cannot find out which one.", [
        ["Bits", "1 \\;\\; 0 \\;\\; 1 \\;\\; 0 \\;\\; 0 \\;\\; 1 \\;\\; 0 \\;\\; 1 \\;\\; 1 \\;\\; 0"],
        ["Rule", T("Bits 6 and 8 are both positive, with no negative pulse between them.")],
        ["Case 1", T("Bit 7 was a 1 and lost its pulse:"), "+ \\;\\; 0 \\;\\; - \\;\\; 0 \\;\\; 0 \\;\\; + \\;\\; \\cS{-} \\;\\; + \\;\\; - \\;\\; 0"],
        ["Case 2", T("Bit 6 was a 0 and got a pulse:"), "+ \\;\\; 0 \\;\\; - \\;\\; 0 \\;\\; 0 \\;\\; \\cS{0} \\;\\; 0 \\;\\; + \\;\\; - \\;\\; 0"],
        ["ans", T("Both cases fit. The code shows an error, but not its place.")],
      ], W("lineRows", { w: FW, bits: "1010010110", rows: [[1, 0, -1, 0, 0, 1, 0, 1, -1, 0]], rowh: 170 }), { gap: 8 }),

      practice(P6, "Practice: a cable with transformers", "A cable of 1.5 km connects two substations with 2 Mb/s. Transformers at both ends protect the equipment against high voltages. The cable passes frequencies up to 3 MHz. Choose between unipolar NRZ, polar NRZ, unipolar RZ, AMI and Manchester, and say why each of the others is wrong. Which problem is left, and how is it solved?", [
        ["Band", T("NRZ and AMI need $R_b = 2$ MHz.<br>RZ and Manchester need $2R_b = 4$ MHz.")],
        ["DC value", T("A transformer stops DC. A long run of 1s gives both NRZ codes a DC value.")],
        ["Problem", T("A run of 0s has no edge in AMI. A pattern with pulses must replace it.")],
        ["ans", T("AMI: it fits into 3 MHz, and it has no DC value.")],
      ], [
        W("chain", { w: FW, h: 80, blocks: [["Transformer", "", ""], ["Transformer", "", ""]] }),
        plot({ h: 200, x: [0, 5], y: [0, 1.5], xaxis: "bottom", xticks: [0, 1, 2, 3, 4], yticks: [], grid: false, xlabel: "$f$ (MHz)", ylabel: "the cable passes", pad: { l: 14, r: 114, t: 34, b: 42 }, curves: [{ f: (f) => (f < 3 ? 1 : 0), cls: "s0", fill: "fd", n: 1600 }] }),
      ], { gap: 14 }),

      practice(P6, "Practice: two wires for data and power", "Two wires connect the pressure transmitters in a power plant. They carry the 24 V DC supply, and also the data in Manchester code. An oscilloscope shows data pulses of two lengths, 16 µs and 32 µs. Find the bit rate and the bandwidth. Why are there two lengths? Why can the data and the DC supply use the same wires?", [
        ["Bit", "\\text{half a bit} = 16 \\text{ µs} \\;\\Rightarrow\\; \\cT{T_b} = \\cT{32} \\text{ µs}"],
        ["Bit rate", "\\cT{R_b} = 1/(32 \\times 10^{-6}) = \\cT{31\\,250} \\text{ b/s}"],
        ["Bandwidth", "1/(\\cT{T_b}/2) = 2\\cT{R_b} = \\cT{62.5} \\text{ kHz}"],
        ["Lengths", T("Where a 1 and a 0 meet, two equal halves join: 32 µs.")],
        ["ans", T("31.25 kb/s, 62.5 kHz. The data have no DC: a filter separates them.")],
      ], W("lineRows", { w: FW, bits: "11010010", rows: ["man"], rowh: 150, nogrid: true }), { gap: 8 }),

      /* ---------------- 7. Delta modulation ---------------- */
      ...(() => {
        // the staircase of a delta modulator: f = message, d = step, dt = time of one sample, K = number of samples
        const stair = (f, d, dt, K, q0) => { let q = q0 || 0; const lv = [], bs = []; for (let k = 0; k < K; k++) { const b = f(k * dt) > q ? 1 : 0; q += b ? d : -d; lv.push(q); bs.push(b); } return { lv, bs, f: (t) => lv[Math.max(0, Math.min(K - 1, floor(t / dt + 1e-9)))] }; };
        const wave = (t) => 0.95 * sin(TAU * t / 6.4 - 0.4), dm = (d, dt) => stair(wave, d, dt, Math.round(8 / dt), -0.4);
        const slow = (t) => 3.6 * sin(TAU * t / 8), diff = range(0, 23, 1).map((k) => slow(k / 3) - (k ? slow((k - 1) / 3) : 0));
        return [
          divider(P7, { y: [-1.2, 1.2], curves: [dashed(wave), { f: dm(0.2, 0.25).f, x: [0, 7.999], cls: "s3", n: 2600 }] }),

          concept(P7, "Send only the difference", DEF([
            ["1", 2, "PCM sends the whole sample", "The samples go from −4 V to 4 V. With steps of 0.5 V, this is $8/0.5 = 16$ levels, or 4 bits."],
            ["2", 4, "DPCM sends the difference", "It goes only from −1 V to 1 V. With the same steps, this is $2/0.5 = 4$ levels, or 2 bits."],
            ["3", 3, "The receiver adds the differences", "It starts with the last value and adds the next difference. So it gets the samples back."],
          ], { rowh: 128, gap: 12 }), [
            mini(133, { y: [-4.4, 5.4], stems: [stems(slow, 0, 1 / 3, 24, "2")] }),
            mini(133, { y: [-4.4, 5.4], stems: [{ x: range(0, 23, 1).map((k) => k / 3), y: diff, cls: "4" }], labels: [[0.6, 5.4, "the same scale", "tl", "dim"]] }),
            mini(133, { y: [-4.4, 5.4], curves: [{ f: (t) => slow(floor(3 * t + 1e-9) / 3), x: [0, 7.99], cls: "s3", n: 2600 }] }),
          ], { top: [T("A sample is similar to the one before. <b>Differential PCM</b> (DPCM) sends only the change.")],
            bottom: [T("The telephone standard G.726 (adaptive DPCM) needs 4 bits for each sample, not 8.")] }),

          concept(P7, "Delta modulation: one bit for each sample", [
            T("<b>Delta modulation</b> (DM) is DPCM with only 1 bit: up or down. The modulator builds a staircase $m_q$."),
            FL([
              ["Up", T("$m > m_q$: it sends a 1, and the staircase rises by the step $\\delta$.")],
              ["Down", T("$m < m_q$: it sends a 0, and the staircase falls by $\\delta$.")],
              ["Receive", T("The receiver builds the same staircase from the bits, and a filter makes it smooth.")],
            ], { labelw: 96, gap: 12, frag: false }),
            KEY("\\cT{R_b} = \\cT{f_s}"),
            T("One bit cannot show a large change. So DM takes many more samples than $2W$, and the steps stay small."),
          ], (() => { const s = dm(0.42, 0.5); return plot({ h: 420, x: [0, 8], y: [-1.75, 1.5], xticks: [], yticks: [], grid: false, xlabel: "$t$", ylabel: "message and <span class='c3'>staircase</span>", pad: { l: 14, r: 50, t: 34, b: 10 }, curves: [{ f: wave, cls: "s0 pl-dash" }, { f: s.f, x: [0, 7.999], cls: "s3", n: 2600 }], rises: [[6.75, s.lv[12], s.lv[13], 3, "$\\delta$"]], labels: s.bs.map((b, k) => [0.5 * k + 0.25, -1.6, String(b), "c", "c1"]) }); })()),

          concept(P7, "The step must fit the slope", DEF([
            ["1", 4, "The step is too small: slope overload", "The message rises faster than the staircase can. The error is large where the message is steep."],
            ["2", 3, "The step is right", "The staircase just follows the steepest part of the message."],
            ["3", 2, "The step is too large: granular noise", "Where the message is flat, the staircase jumps up and down around it."],
          ], { rowh: 138, gap: 14 }), [0.13, 0.26, 0.7].map((d) => mini(141, { y: [-1.55, 1.55], pad: { l: 10, r: 40, t: 8, b: 4 }, curves: [{ f: wave, cls: "s0 pl-dash" }, { f: dm(d, 0.25).f, x: [0, 7.999], cls: "s3", n: 2600 }] })),
            { bottom: [T("<b>Adaptive</b> delta modulation changes the step: it is large where the message is steep, and small where the message is flat. So both errors stay small.")] }),

          concept(P7, "The two limits of the step", [
            FL([
              ["Staircase", T("One step $\\delta$ in each $T_s$. Its largest slope:"), "\\cH{\\delta}/\\cT{T_s} = \\cH{\\delta}\\,\\cT{f_s}"],
              ["Message", rule("\\tfrac{d}{dt}\\sin(2\\pi f_mt) = 2\\pi f_m\\cos(2\\pi f_mt)"), T("A tone (amplitude $A_m$, frequency $f_m$) has at most the slope $2\\pi f_mA_m$.")],
            ], { labelw: 112, gap: 10, frag: false }),
            KEY("\\text{no slope overload: } \\;\\; \\cH{\\delta}\\,\\cT{f_s} \\ge 2\\pi\\cT{f_m}\\cH{A_m}", { tone: "ans" }),
            T("Where the message is flat, the error is between $-\\delta$ and $\\delta$. A quantizer with the step $2\\delta$ has the same error. The noise power of a quantizer is its step squared, divided by 12:"),
            KEY("\\text{granular noise: } \\;\\; \\cH{P_g} = \\dfrac{(2\\cH{\\delta})^2}{12} = \\dfrac{\\cH{\\delta}^2}{3}", { tone: "ans" }),
          ], [
            plot({ h: 250, x: [0, 5], y: [0, 5.6], xticks: [], yticks: [], grid: false, xlabel: "$t$", ylabel: "steepest staircase", pad: { l: 14, r: 50, t: 34, b: 10 }, curves: [{ f: (t) => floor(t) + 1, x: [0, 4.999], cls: "s3", n: 2600 }, dashed((t) => t + 0.5, { x: [0, 4.7], n: 2 })], spans: [[2, 3, 2.45, 1, ""]], rises: [[3.35, 3, 4, 2, "$\\delta$"]], labels: [[2.5, 2.3, "$T_s$", "t", "c1"]] }),
            plot({ h: 224, x: [0, 8], y: [-1.6, 1.9], xticks: [], yticks: [[-1, "$-\\delta$"], [1, "$\\delta$"]], grid: false, xlabel: "$t$", ylabel: "error for a flat message", pad: { l: 50, r: 50, t: 34, b: 10 }, curves: [{ f: (t) => (floor(t) % 2 ? -1 : 1) * (0.55 + 0.4 * sin(1.7 * floor(t))), x: [0, 7.999], cls: "s4", n: 2600 }], hlines: [[1, "sd pl-dash"], [-1, "sd pl-dash"]] }),
          ]),

          { kind: "visual", part: P7, title: "A delta modulator",
            blocks: [
              T("A message of 1 kHz (dashed), its staircase (green) and the bits, for $f_s = 32$ kSa/s. On the website, the sliders change the step $\\delta$ and the amplitude $A_m$ of the message."),
              W("deltaMod", { d: 0.3, a: 1.5 }),
            ] },

          example(P7, "Example: the smallest step", "A tone of <b class='c2'>1.2 V</b> at <b class='c1'>600 Hz</b> is sent with DM. The modulator takes <b class='c1'>48 kSa/s</b>.", "the step $\\delta$, the bit rate, the granular noise", [
            ["Variables", T("$A_m = 1.2$ V, $f_m = 600$ Hz, $f_s = 48$ kSa/s")],
            ["Equation", "\\cH{\\delta}\\,\\cT{f_s} \\ge 2\\pi\\cT{f_m}\\cH{A_m}, \\quad \\cT{R_b} = \\cT{f_s}, \\quad \\cH{P_g} = \\cH{\\delta}^2/3"],
            ["Substitute", "\\cH{\\delta} \\ge \\dfrac{2\\pi \\times 600 \\times 1.2}{48\\,000}, \\quad \\cH{P_g} = \\dfrac{0.0942^2}{3}"],
            ["Calculate", "\\cH{\\delta} \\ge \\cH{0.0942} \\text{ V}, \\quad \\cH{P_g} = \\cH{0.0030} \\text{ W in 1 Ω}"],
            ["ans", T("94.2 mV, 48 kb/s and 3.0 mW")],
          ], plot({ h: 320, x: [0, 1.7], y: [-1.7, 2.9], xticks: [0, 0.5, 1, 1.5], yticks: [[-1.2, "−1.2"], 0, 1.2], xlabel: "$t$ (ms)", ylabel: "message (V)", pad: { l: 58, r: 88, t: 34, b: 42 }, curves: [{ f: (t) => 1.2 * sin(TAU * 0.6 * t), cls: "s0" }, { f: (t) => 1.2 * TAU * 0.6 * t, x: [-0.02, 0.36], n: 2, cls: "s2 pl-dash" }], labels: [[0.42, 1.75, "steepest slope", "l", "c2"]] }), { gap: 20 }),

          example(P7, "Example: a low tone and a high tone", "A delta modulator has <b class='c2'>$\\delta = 0.1$ V</b> and <b class='c1'>$f_s = 50$ kSa/s</b>. Two tones have <b class='c1'>500 Hz</b> and <b class='c1'>3 kHz</b>.", "the largest amplitude of each tone", [
            ["Variables", T("Largest slope of the staircase: $\\delta f_s = 5000$ V/s")],
            ["Equation", "2\\pi\\cT{f_m}\\cH{A_m} \\le \\cH{\\delta}\\,\\cT{f_s} \\;\\Rightarrow\\; \\cH{A_m} \\le \\dfrac{\\cH{\\delta}\\,\\cT{f_s}}{2\\pi\\cT{f_m}}"],
            ["500 Hz", "\\cH{A_m} \\le 5000/(2\\pi \\times 500) = \\cH{1.59} \\text{ V}"],
            ["3 kHz", "\\cH{A_m} \\le 5000/(2\\pi \\times 3000) = \\cH{0.265} \\text{ V}"],
            ["ans", T("A high tone must be 6 times weaker. Speech is like this, so DM is good for speech.")],
          ], plot({ h: 330, x: [0, 4000], y: [0, 3], xaxis: "bottom", xticks: [500, 3000], yticks: [[0.265, "0.27"], [1.59, "1.59"]], xlabel: "$f_m$ (Hz)", ylabel: "largest $A_m$ (V)", pad: { l: 64, r: 100, t: 34, b: 42 }, curves: [{ f: (f) => 5000 / (TAU * f), x: [340, 3900], cls: "s2" }], dots: [[500, 1.59, "f2 s2"], [3000, 0.265, "f2 s2"]] }), { gap: 14, show: [[0, 4]] }),

          { kind: "concept", part: P7, title: "PCM, DPCM and DM compared",
            blocks: [TB(["", "PCM", "DPCM", "DM"], [
              ["Bits per sample", "8 to 16", "fewer, for example 4", "1"],
              ["Sampling rate", "a little above $2W$", "a little above $2W$", "many times $2W$"],
              ["Strengths", "Each sample stands alone, and its error is always small.", "Fewer bits for the same step, when neighbouring samples are similar", "The simplest circuit. No groups of bits, so no start of a group to find"],
              ["Limits", "The highest bit rate", "A wrong bit also changes the next samples.", "Slope overload and granular noise"],
              ["Uses", "Telephone network, audio CD, measurement", "Telephone speech with 32 kb/s", "Speech for Bluetooth headsets (adaptive DM)"],
            ], { full: true, widths: [180, 310, 315, 315] }),
            T("Choose PCM when the value of each sample counts. Choose DPCM to save bits on a costly link. Choose DM for speech with a simple circuit.")] },

          practice(P7, "Practice: a valve closes", "A valve in a gas line closes, and the voltage of a pressure sensor rises evenly from 1 V to 4 V in 20 ms. A delta modulator takes 2000 samples per second with a step of 50 mV. Can its staircase follow? How far is it behind at the end of the rise? Find two different changes that solve the problem, and the disadvantage of each.", [
            ["Slopes", "\\text{message: } (4 - 1)/0.02 = \\cH{150} \\text{ V/s}", "\\text{staircase: } \\cH{\\delta}\\,\\cT{f_s} = 0.05 \\times 2000 = \\cH{100} \\text{ V/s}"],
            ["Behind", "(150 - 100) \\times 0.02 = 1 \\text{ V}"],
            ["Step", "\\cH{\\delta} \\ge 150/2000 = \\cH{75} \\text{ mV: more granular noise}"],
            ["Rate", "\\cT{f_s} \\ge 150/0.05 = \\cT{3000} \\text{ Sa/s: more bits}"],
            ["ans", T("No: 1 V behind. 75 mV or 3000 Sa/s")],
          ], plot({ h: 270, x: [0, 36], y: [0, 5.4], xticks: [0, 10, 20, 30], yticks: [1, 4], xlabel: "$t$ (ms)", ylabel: "pressure sensor (V)", pad: { l: 40, r: 88, t: 34, b: 42 }, curves: [{ f: (t) => 1 + 3 * Math.max(0, Math.min(1, (t - 5) / 20)), cls: "s0" }] }), { labelw: 92, gap: 14 }),

          selfStudy(practice(P7, "Practice: DM or PCM with 64 kb/s", "A voice link carries 64 kb/s. A test tone of 800 Hz and 1 V fills the range. System 1 is PCM with 8000 samples per second. System 2 is DM with the smallest step without slope overload. Its granular noise is spread evenly from 0 Hz to 64 kHz, and a low-pass filter at 4 kHz follows. Which system has the better signal-to-noise ratio, and by how much?", [
            ["PCM", "64/8 = 8 \\text{ bits: } \\;\\; 1.76 + 6.02 \\times 8 = \\cR{49.9} \\text{ dB}"],
            ["Step", "\\cH{\\delta}\\,\\cT{f_s} = 2\\pi\\cT{f_m}\\cH{A_m}", "\\cH{\\delta} = 2\\pi \\times 800 \\times 1/64\\,000 = \\cH{0.0785} \\text{ V}"],
            ["Noise", "\\cH{P_g} = \\cH{\\delta}^2/3 = 0.00206 \\text{ W in 1 Ω}", "\\text{filter: } 0.00206 \\times 4/64 = \\cH{0.000129} \\text{ W}"],
            ["DM", "10\\log_{10}\\dfrac{1^2/2}{0.000129} = \\cR{35.9} \\text{ dB}"],
            ["ans", T("PCM is better, by 14 dB.")],
          ], [
            W("chain", { w: FW, h: 80, blocks: [["PCM or DM", "", ""], ["64 kb/s", "", ""]] }),
            plot({ h: 210, x: [0, 80], y: [0, 1.7], xaxis: "bottom", xticks: [4, 64], yticks: [], grid: false, xlabel: "$f$ (kHz)", ylabel: "noise of DM, and the filter (dashed)", pad: { l: 14, r: 100, t: 34, b: 42 }, curves: [{ f: (f) => (f < 64 ? 0.7 : 0), cls: "s0", fill: "fd", n: 1600 }, { f: (f) => (f < 4 ? 1.1 : 0), cls: "sd pl-dash", n: 1600 }] }),
          ], { labelw: 84, gap: 9 })),

          practice(P7, "Practice: choose the coding", "Choose PCM, DPCM or DM for each system, and give the reason. (a) A fault recorder must show a current exactly, also when it changes suddenly. (b) A telephone company wants two times as many calls on a satellite link, with the same sampling rate. (c) The intercom of a lift needs speech with a very simple circuit.", [
            ["", T("PCM: each sample has its own bits, so a sudden change is no problem. DM would have slope overload.")],
            ["", T("DPCM: 4 bits for each sample and not 8, so each call needs half the bit rate.")],
            ["", T("DM: a comparator and a staircase are enough. The high tones of speech are weak, so it can follow.")],
          ], [
            mini(104, { y: [-1.4, 1.4], pad: { l: 10, r: 40, t: 8, b: 4 }, curves: [{ f: (t) => (t < 3 ? 0.18 * sin(TAU * t / 1.4) : 1.05 * sin(TAU * (t - 3) / 1.4) + 0.25 * exp(-(t - 3))), cls: "s0", n: 1400 }] }),
            W("chain", { w: FW, h: 104, blocks: [["Calls", "", ""], ["Satellite", "", ""]] }),
            W("chain", { w: FW, h: 104, blocks: [["Lift", "", ""], ["Office", "", ""]] }),
          ], { labelw: 0, letters: true, rowh: 104, gap: 8 }),
        ];
      })(),

      /* ---------------- 8. Chapter review ---------------- */
      divider(P8, { y: [-0.1, 1.3], xaxis: "bottom", curves: [pulses(pwmList, 1), dashed((t) => 0.5 + 0.42 * msg(t))] }),

      { kind: "summary", part: P8, title: "Summary",
        cols: [[
          DEF([
            ["1", 2, "Pulse modulation and PAM", "Value = rest value + constant × $m$. Outside $\\pm m_{\\max}$ it saturates. In PAM, a filter gives $D$ times the message."],
            ["2", 1, "PWM", "A comparator gives $D = ½ + m/(2V_c)$. The average is $DA$. A switch loses little, so PWM controls power."],
            ["3", 4, "PPM", "Equal, short pulses. Noise moves an edge only a little, but the receiver needs a clock."],
          ], { gap: 12 }),
        ], [
          DEF([
            ["4", 0, "Choosing", "AM, FM and PM for an antenna, PWM for power"],
            ["5", 3, "PCM", "$n$ bits for each sample: $R_b = nf_s$ and $B_{\\min} = R_b/2$. One more bit adds 6 dB."],
            ["6", 1, "Line codes", "AMI has no DC value. Manchester has an edge in each bit, but a wide band."],
            ["7", 3, "Delta modulation", "1 bit for each sample. The step must be neither too small nor too large."],
          ], { gap: 10 }),
        ]] },

      { kind: "formulas", part: P8, title: "Key formulas (1): PAM, PWM and PPM",
        cols: [[
          KEY("\\cH{A} = \\cH{A_0} + \\cH{k_a}m, \\qquad \\cT{\\tau} = \\cT{\\tau_0} + \\cT{k_w}m"),
          KEY("\\cS{t_p} = \\cS{t_0} + \\cS{k_t}m, \\qquad |m| \\le m_{\\max}"),
          KEY("\\text{constant} = \\dfrac{\\text{change of the value}}{\\text{change of } m}"),
          KEY("\\text{PAM filter: } \\;\\; \\cR{\\text{output}} = \\cT{D}\\cH{A_0} + \\cT{D}\\cH{k_a}m"),
        ], [
          KEY("\\cT{D} = \\dfrac{\\cT{\\tau}}{\\cT{T_s}} = \\dfrac{1}{2} + \\dfrac{m}{2\\cH{V_c}}"),
          KEY("\\cH{V_{\\text{avg}}} = \\cT{D}\\cH{A}, \\;\\; \\cH{V_{\\text{rms}}} = \\cH{A}\\sqrt{\\cT{D}}, \\;\\; \\cH{P} = \\cT{D}\\,\\dfrac{\\cH{A}^2}{R}"),
          KEY("\\text{inverter with } {\\pm}\\cH{A}\\text{: } \\;\\; \\cH{v_{\\text{avg}}} = \\dfrac{\\cH{A}}{\\cH{V_c}}\\,m"),
          KEY("\\text{edge: } \\;\\; \\cS{\\Delta t} = \\dfrac{\\cH{v_n}\\,\\cT{t_r}}{\\cH{A}}, \\quad \\text{error} = \\dfrac{\\cS{\\Delta t}}{\\cS{k_t}}"),
        ]] },

      { kind: "formulas", part: P8, title: "Key formulas (2): PCM, line codes and DM",
        cols: [[
          KEY("\\cH{L} = 2^{\\,\\cH{n}}, \\quad \\cT{R_b} = \\cH{n}\\cT{f_s} = \\dfrac{1}{\\cT{T_b}}, \\quad \\cT{f_s} > 2\\cT{W}"),
          KEY("\\cT{B_{\\min}} = \\dfrac{\\cT{R_b}}{2}"),
          KEY("\\cT{R_b} = \\dfrac{\\text{bits of a frame}}{\\text{time of a frame}}"),
          KEY("\\cR{\\SQNR_{\\text{dB}}} = 1.76 + 6.02\\,\\cH{n}"),
        ], [
          KEY("\\text{NRZ, AMI: } \\cT{R_b}, \\qquad \\text{RZ, Manchester: } 2\\cT{R_b}"),
          KEY("\\text{run without an edge: } \\;\\; N < \\dfrac{1}{2\\varepsilon}"),
          KEY("\\text{DM: } \\;\\; \\cT{R_b} = \\cT{f_s}, \\qquad \\cH{\\delta}\\,\\cT{f_s} \\ge 2\\pi\\cT{f_m}\\cH{A_m}"),
          KEY("\\text{granular noise: } \\;\\; \\cH{P_g} = \\dfrac{\\cH{\\delta}^2}{3}"),
        ]] },

      { kind: "terms", part: P8, title: "Key terms (1)",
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

      { kind: "terms", part: P8, title: "Key terms (2)",
        blocks: [TB(["Term", "Meaning"], [
          ["pulse code modulation (PCM)", "each sample is sent as a group of $n$ bits"],
          ["baseband", "transmission without a carrier, from about 0 Hz up"],
          ["line code", "the voltage that carries the bits on a cable"],
          ["NRZ, RZ", "the level stays for the whole bit, or returns to 0 V after half a bit"],
          ["alternate mark inversion (AMI)", "a 0 is 0 V, and the 1s are $+A$ and $-A$ in turn"],
          ["Manchester code", "each bit has an edge in its middle: up for 1, down for 0"],
          ["differential PCM (DPCM)", "only the change from sample to sample is sent"],
          ["delta modulation (DM)", "one bit for each sample: the staircase goes up or down"],
          ["slope overload, granular noise", "the step $\\delta$ is too small, or too large, for the message"],
        ], { full: true, widths: [440, null] })] },

      { kind: "review", part: P8, title: "Review questions",
        blocks: [L([
          "Why does noise on the flat top of a pulse harm PAM, but not PWM?",
          "A PPM receiver loses its clock for a moment. Why are all its values wrong?",
          "Why does the motor in a PWM drive not stop between two pulses?",
          "A PCM system gets one more bit per sample. What becomes better, and what does it cost?",
          "The bits 0 0 0 0 0 0 are sent in AMI and in Manchester. Which receiver can lose its clock?",
          "A delta modulator has slope overload. Which two changes help? What does each one cost?",
        ], { ordered: true })],
        answer: [L([
          "In PAM, the height is the message. In PWM, only the times of the edges count.",
          "The position is counted from the start of the slot. A wrong start shifts every value.",
          "Its coil keeps the current going, so only the average voltage counts.",
          "The SQNR rises by 6 dB. The bit rate rises by $f_s$, and the bandwidth by $f_s/2$.",
          "The AMI receiver: the voltage stays at 0 V. Manchester has an edge in each bit.",
          "A larger step gives more granular noise. A higher $f_s$ gives a higher bit rate.",
        ], { ordered: true })] },

      { kind: "homework", part: P8, title: "Homework (1)",
        blocks: [L([
          "The samples of a message are 1.5 V, −2 V and 0.5 V, one every 200 µs. A PAM modulator has the rest height 3 V and 1 V/V. A PWM modulator has the rest width 100 µs, and a PPM modulator has the rest position 90 µs. Both change by 40 µs for each volt. Find the three heights, widths and positions. Which message voltage saturates the PWM modulator?",
          "A flow meter in a pumping station sends its value with PPM. The pulse stands at 35 µs in its slot for 20 m³/h, and at 65 µs for 80 m³/h. The meter is linear up to 100 m³/h. Where is the pulse for 0 m³/h? Which flow belongs to 50 µs? One day the pulse stands at 80 µs. What does the operator learn from it?",
        ], { ordered: true, style: { display: "flex", flexDirection: "column", gap: "16px" } })],
        answer: [L([
          "Heights $3 + m$: 4.5, 1 and 3.5 V. Widths $100 + 40m$: 160, 20 and 120 µs. Positions $90 + 40m$: 150, 10 and 110 µs. The width reaches 200 µs or 0 µs at ±2.5 V.",
          "$30/60 = 0.5$ µs for 1 m³/h, so 0 m³/h is at $35 - 10 = 25$ µs. 50 µs: $25/0.5 = 50$ m³/h. 80 µs: $55/0.5 = 110$ m³/h, above 100. The meter saturates, and the flow is too high to be measured.",
        ], { ordered: true })] },

      { kind: "homework", part: P8, title: "Homework (2)",
        blocks: [L([
          "The motor of a forklift makes 2000 turns per minute at 80 V. A PWM drive with a sawtooth from −10 V to 10 V at 16 kHz must give 1300 turns per minute. Find the duty cycle, the average voltage, the pulse width and the control voltage. The motor takes 50 A, and the transistor has 2 mΩ when it is on. How much power does it lose, and how much would a series resistor lose?",
          "Choose AM, FM, PM or PWM, and give two reasons and one weakness for each choice. (a) An electric ferry charges its batteries, and the charging power must be set between 5% and 100%. (b) A bus company wants clear speech between its office and its buses, but the engines make electric noise.",
        ], { ordered: true, start: 3, style: { display: "flex", flexDirection: "column", gap: "16px" } })],
        answer: [L([
          "$D = 1300/2000 = 0.65$, 52 V, $0.65 \\times 62.5 = 40.6$ µs, $m = 0.15 \\times 20 = 3$ V. Transistor: $0.65 \\times 0.002 \\times 50^2 = 3.25$ W. Resistor: $(80 - 52) \\times 50 = 1400$ W.",
          "(a) PWM: almost no loss, and a microcontroller makes it. Its steep edges disturb radios. (b) FM: the receiver ignores noise in the amplitude, and the amplifier is efficient. The channel is wider than for AM.",
        ], { ordered: true, start: 3 })] },

      { kind: "homework", part: P8, title: "Homework (3)",
        blocks: [L([
          "A PCM system takes 16 000 samples per second and has 1024 levels. Find the bits per sample, the bit rate, the smallest baseband bandwidth, the highest message frequency, and the SQNR of a sine that fills the range. Later, the signal must use an old cable that passes only 60 kHz, with the same sampling rate. How many bits per sample are possible now, and what is the new SQNR?",
          "A measuring unit in a substation sends 50 frames per second. One frame has 6 values of 32 bits, and 288 further bits for the time, the address and an error check. Find its bit rate. A line with 256 kb/s may be filled to 75%. How many such units can share it? Which baseband bandwidth does the line need at least?",
        ], { ordered: true, start: 5, style: { display: "flex", flexDirection: "column", gap: "16px" } })],
        answer: [L([
          "$1024 = 2^{10}$: 10 bits, 160 kb/s, 80 kHz, below 8 kHz, $1.76 + 60.2 = 62.0$ dB. Old cable: $R_b \\le 2 \\times 60 = 120$ kb/s, $120/16 = 7.5$, so 7 bits and $1.76 + 42.14 = 43.9$ dB.",
          "$6 \\times 32 + 288 = 480$ bits, and $480 \\times 50 = 24$ kb/s. $0.75 \\times 256 = 192$ kb/s, and $192/24 = 8$ units. $256/2 = 128$ kHz.",
        ], { ordered: true, start: 5 })] },

      { kind: "homework", part: P8, title: "Homework (4)",
        blocks: [L([
          "The bits 0 1 1 0 0 0 1 1 are sent with 4 Mb/s. Draw the signal in AMI and in Manchester code. Find the bandwidth of both. The cable has transformers and passes 5 MHz. Which code fits? The clocks of the two ends differ by 0.02%. How many bits, and how many microseconds, may pass without an edge?",
          "A tone of 0.8 V at 1.5 kHz is sent with delta modulation and 60 000 samples per second. Find the bit rate, the smallest step without slope overload, and the power of the granular noise in 1 Ω. The same modulator then sends a tone of 500 Hz. How large may its amplitude be? Why is a larger step not always better?",
        ], { ordered: true, start: 7, style: { display: "flex", flexDirection: "column", gap: "16px" } })],
        answer: [L([
          "AMI: 0, $+$, $-$, 0, 0, 0, $+$, $-$. Manchester: down, up, up, down, down, down, up, up in the middle of the bits. 4 MHz and 8 MHz: only AMI fits. $N < 1/(2 \\times 0.0002) = 2500$ bits, or $2500/4 = 625$ µs.",
          "60 kb/s. $\\delta \\ge 2\\pi \\times 1500 \\times 0.8/60\\,000 = 0.126$ V. $P_g = 0.126^2/3 = 5.3$ mW. At 500 Hz, the amplitude may be 3 times as large: 2.4 V. A larger step gives more granular noise.",
        ], { ordered: true, start: 7 })] },
    ],
  });
})();
