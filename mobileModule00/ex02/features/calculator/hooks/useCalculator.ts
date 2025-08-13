import { useState } from "react";

// Operators supported
type Op = "+" | "-" | "×" | "/";

export default function useCalculator() {
  const [expr, setExpr] = useState("0");
  const [display, setDisplay] = useState("0");

  const [justEvaluated, setJustEvaluated] = useState(false);

  // ---------- Helpers ----------
  const isOp = (c: string): c is Op =>
    c === "+" || c === "-" || c === "×" || c === "/";

  const trimTrailingOps = (s: string) => s.replace(/[+\-×/]+$/g, "");

  const stripSpaces = (s: string) => s.replace(/\s+/g, "");

  // find the current number segment at the end of expr (includes unary '-')
  const getTailNumber = (s: string) => {
    const t = stripSpaces(s);
    if (t === "" || t === "-") return "";
    let i = t.length - 1;
    // Walk back through digits and '.'
    while (i >= 0 && /[0-9.]/.test(t[i])) i--;
    // include unary '-' if present
    if (i >= 0 && t[i] === "-" && (i === 0 || isOp(t[i - 1]))) i--;
    return t.slice(i + 1);
  };

  // format numbers safely
  const formatNumber = (n: number) => {
    if (!isFinite(n)) return "Error";
    const abs = Math.abs(n);
    if (abs >= 1e12 || (abs > 0 && abs < 1e-9)) {
      // scientific with up to 10 significant digits
      const s = n.toExponential(10);
      return s.replace(/(\.\d*?)(0+)(e[+-]?\d+)$/i, "$1$3").replace(/\.e/, "e");
    }
    // fixed up to 10 decimals, then trim zeros
    const fixed = Number.isInteger(n) ? String(n) : n.toFixed(10);
    return fixed.replace(/\.0+$|(?<=\..*?)0+$/g, "").replace(/\.$/, "");
  };

  // Tokenize including unary minus
  const tokenize = (s: string): (number | Op)[] => {
    const src = stripSpaces(s);
    const out: (number | Op)[] = [];
    if (!src) return out;

    let i = 0;
    let last: "start" | "num" | "op" = "start";
    while (i < src.length) {
      const ch = src[i];
      if (/[0-9.]/.test(ch)) {
        // read number
        let j = i;
        let dotCount = 0;
        while (j < src.length && /[0-9.]/.test(src[j])) {
          if (src[j] === ".") dotCount++;
          if (dotCount > 1) throw new Error("Invalid number");
          j++;
        }
        const numStr = src.slice(i, j);
        if (numStr === ".") throw new Error("Invalid number");
        out.push(Number(numStr));
        i = j;
        last = "num";
        continue;
      }
      if (isOp(ch)) {
        // unary minus
        if (ch === "-" && (last === "start" || last === "op")) {
          // attach to the upcoming number
          // read sign + number
          let j = i + 1;
          if (j >= src.length) throw new Error("Dangling unary minus");
          // next must start a number
          if (!/[0-9.]/.test(src[j])) throw new Error("Invalid unary minus");
          let dotCount = 0;
          while (j < src.length && /[0-9.]/.test(src[j])) {
            if (src[j] === ".") dotCount++;
            if (dotCount > 1) throw new Error("Invalid number");
            j++;
          }
          const numStr = "-" + src.slice(i + 1, j);
          if (numStr === "-.") throw new Error("Invalid number");
          out.push(Number(numStr));
          i = j;
          last = "num";
          continue;
        }
        out.push(ch);
        i++;
        last = "op";
        continue;
      }
      throw new Error("Invalid character");
    }
    // expression cannot end with operator
    if (last === "op") throw new Error("Trailing operator");
    return out;
  };

  // Shunting-yard to RPN then eval
  const precedence = (op: Op) => (op === "×" || op === "/" ? 2 : 1);
  const toRPN = (tokens: (number | Op)[]) => {
    const out: (number | Op)[] = [];
    const stack: Op[] = [];
    for (const t of tokens) {
      if (typeof t === "number") out.push(t);
      else {
        while (
          stack.length &&
          precedence(stack[stack.length - 1]) >= precedence(t)
        ) {
          out.push(stack.pop() as Op);
        }
        stack.push(t);
      }
    }
    while (stack.length) out.push(stack.pop() as Op);
    return out;
  };
  const evalRPN = (tokens: (number | Op)[]) => {
    const st: number[] = [];
    for (const t of tokens) {
      if (typeof t === "number") st.push(t);
      else {
        const b = st.pop();
        const a = st.pop();
        if (a === undefined || b === undefined) throw new Error("Malformed");
        let v = 0;
        switch (t) {
          case "+":
            v = a + b;
            break;
          case "-":
            v = a - b;
            break;
          case "×":
            v = a * b;
            break;
          case "/":
            v = b === 0 ? Number.NaN : a / b;
            break;
        }
        if (!isFinite(v)) throw new Error("Math error");
        st.push(v);
      }
    }
    if (st.length !== 1) throw new Error("Malformed");
    return st[0];
  };

  // ---------- Mutators ----------
  const setExprAndDisplayFromTail = (nextExpr: string) => {
    const cleaned = nextExpr === "" ? "0" : nextExpr;
    setExpr(cleaned);
    const tail = getTailNumber(cleaned);
    setDisplay(tail === "" ? "0" : tail);
  };

  const pressDigit = (d: string) => {
    if (justEvaluated) {
      // start a new expression
      setJustEvaluated(false);
      return setExprAndDisplayFromTail(d === "." ? "0." : d);
    }

    // if expr is "0" and digit is not '.' or operator, replace leading zero
    if (expr === "0") return setExprAndDisplayFromTail(d === "." ? "0." : d);

    setExprAndDisplayFromTail(expr + d);
  };

  const pressDot = () => {
    if (justEvaluated) {
      setJustEvaluated(false);
      return setExprAndDisplayFromTail("0.");
    }
    const tail = getTailNumber(expr);
    if (tail.includes(".")) return; // ignore
    if (expr === "0" || expr === "" || isOp(expr.slice(-1))) {
      return setExprAndDisplayFromTail(expr + "0.");
    }
    setExprAndDisplayFromTail(expr + ".");
  };

  const pressOp = (op: Op) => {
    if (justEvaluated) {
      // continue from result
      setJustEvaluated(false);
      const base = display;
      setExpr(`${base}${op}`);
      return;
    }
    if (expr === "0") {
      if (op === "-") return setExpr("-"); // unary minus start
      return; // ignore other ops at start
    }
    const last = expr.slice(-1);
    if (isOp(last)) {
      // allow unary '-' directly after another op
      if (op === "-" && last !== "-") return setExpr(expr + "-");
      // replace operator (avoid sequences like ++, +×)
      return setExpr(expr.slice(0, -1) + op);
    }
    setExpr(expr + op);
  };

  const backspace = () => {
    if (justEvaluated) {
      // if result shown, start fresh
      setJustEvaluated(false);
      return setExprAndDisplayFromTail("0");
    }
    if (expr === "0") return;
    const next = expr.slice(0, -1);
    setExprAndDisplayFromTail(next);
  };

  const clearAll = () => {
    setJustEvaluated(false);
    setExpr("0");
    setDisplay("0");
  };

  const equals = () => {
    try {
      const sanitized = trimTrailingOps(expr);
      const tokens = tokenize(sanitized);
      const rpn = toRPN(tokens);
      const val = evalRPN(rpn);
      const out = formatNumber(val);
      setDisplay(out);
      setExpr(sanitized);
      setJustEvaluated(true);
    } catch (e) {
      setDisplay("Error");
      setJustEvaluated(true);
    }
  };

  // ---------- Public onKey ----------
  const onKey = (raw: string) => {
    let k = raw;
    console.log("Key pressed:", k);

    // if (k === "÷") k = "/"; // normalize

    // if (/^\d$/.test(k)) return pressDigit(k);
    // if (k === "00") return pressDigit("00");
    // if (k === ".") return pressDot();

    // if (k === "AC") return clearAll();
    // if (k === "C") return backspace();

    // if (k === "=") return equals();

    // if ((["+", "-", "×", "/"] as const).includes(k as Op))
    //   return pressOp(k as Op);
  };

  return { display, expr, onKey };
}
