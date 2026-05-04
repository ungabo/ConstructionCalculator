const fs = require("fs");
const path = require("path");
const vm = require("vm");

class Element {
  constructor(document, tagName, id) {
    this.document = document;
    this.tagName = tagName.toUpperCase();
    this.id = id || "";
    this.children = [];
    this.attributes = {};
    this.className = "";
    this.title = "";
    this.type = "";
    this.onclick = null;
    this._innerHTML = "";
    if (this.id) {
      this.document.elements[this.id] = this;
    }
    this.document.allElements.push(this);
  }

  appendChild(child) {
    child.parentNode = this;
    this.children.push(child);
    return child;
  }

  setAttribute(name, value) {
    this.attributes[name] = String(value);
  }

  getAttribute(name) {
    return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null;
  }

  blur() {}

  set innerHTML(value) {
    this._innerHTML = String(value);
    this.children = [];
    const spanPattern = /<span class="([^"]*)"(?: data-sub="([^"]*)")?>([\s\S]*?)<\/span>/g;
    let match;
    while ((match = spanPattern.exec(this._innerHTML)) !== null) {
      const span = new Element(this.document, "span");
      span.className = match[1];
      if (match[2]) {
        span.setAttribute("data-sub", match[2]);
      }
      span._innerHTML = match[3];
      this.appendChild(span);
    }
  }

  get innerHTML() {
    return this._innerHTML;
  }

  get innerText() {
    return this._innerHTML.replace(/<[^>]+>/g, "");
  }
}

class FakeDocument {
  constructor() {
    this.readyState = "complete";
    this.elements = {};
    this.allElements = [];
    this.listeners = {};
    this.activeElement = null;
    ["helpToggle", "closeOverlay", "overlay", "overlayKicker", "overlayTitle", "overlayBody", "pad", "modeLine", "mainDisplay", "detailDisplay"].forEach((id) => {
      const tag = id === "pad" ? "section" : id === "helpToggle" || id === "closeOverlay" ? "button" : "div";
      new Element(this, tag, id);
    });
    this.elements.overlay.className = "overlay hidden";
  }

  getElementById(id) {
    return this.elements[id] || null;
  }

  createElement(tagName) {
    return new Element(this, tagName);
  }

  addEventListener(type, handler) {
    if (!this.listeners[type]) {
      this.listeners[type] = [];
    }
    this.listeners[type].push(handler);
  }

  querySelectorAll(selector) {
    if (selector === "[data-sub]") {
      return this.allElements.filter((element) => element.getAttribute("data-sub") !== null);
    }
    return [];
  }

  dispatchKey(key) {
    const event = {
      key,
      preventDefault() {
        this.defaultPrevented = true;
      },
      defaultPrevented: false
    };
    (this.listeners.keydown || []).forEach((handler) => handler(event));
  }
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

const document = new FakeDocument();
const context = {
  document,
  console,
  Math,
  String,
  Number,
  parseFloat,
  isNaN,
  isFinite,
  setTimeout,
  clearTimeout
};
context.window = context;

const appPath = path.join(__dirname, "..", "web", "app.js");
vm.runInNewContext(fs.readFileSync(appPath, "utf8"), context, { filename: appPath });

function button(id) {
  const found = document.allElements.find((element) => element.tagName === "BUTTON" && element.getAttribute("data-id") === id);
  assert(found, `Missing button: ${id}`);
  return found;
}

function click(id) {
  const target = button(id);
  assert(typeof target.onclick === "function", `Button has no click handler: ${id}`);
  target.onclick();
}

function display() {
  return document.getElementById("mainDisplay").innerHTML;
}

function subText(id) {
  const found = document.allElements.find((element) => element.getAttribute("data-sub") === id);
  return found ? found.innerHTML : "";
}

const ids = document.allElements
  .filter((element) => element.tagName === "BUTTON" && element.getAttribute("data-id"))
  .map((element) => element.getAttribute("data-id"));
assert(ids.length >= 75, `Expected at least 75 calculator buttons, found ${ids.length}`);
assert(new Set(ids).size === ids.length, "Duplicate data-id buttons found");
assert(!ids.includes("off"), "Off button should not be present in an app");
assert(display() === "Welcome to GabeCalc", `Initial welcome display missing; display is ${display()}`);

click("on");
click("1");
click("2");
assert(display() === "12", `Button number entry failed; display is ${display()}`);

click("on");
document.dispatchKey("3");
document.dispatchKey("4");
assert(display() === "34", `Keyboard number entry failed; display is ${display()}`);

click("on");
click("3");
click("ft");
click("rise");
click("6");
click("ft");
click("run");
click("pitch");
assert(display() === "6", `Pitch from rise/run failed; display is ${display()}`);
assert(subText("rise").indexOf("3 ft") >= 0, "Rise value did not appear on Rise button");
assert(subText("run").indexOf("6 ft") >= 0, "Run value did not appear on Run button");

click("on");
click("1");
click("0");
click("ft");
click("length");
click("1");
click("2");
click("ft");
click("width");
click("4");
click("inch");
click("height");
click("concrete");
assert(display().indexOf("cu yd") >= 0, `Concrete result should be cubic yards; display is ${display()}`);
assert(subText("length").indexOf("10 ft") >= 0, "Length value did not appear on Length button");

const beforeHelp = display();
document.getElementById("helpToggle").onclick();
assert(document.getElementById("overlayTitle").innerHTML === "What the ? button does", "Help toggle did not explain itself");
click("length");
assert(display() === beforeHelp, "Help mode changed the calculator display");
assert(document.getElementById("overlay").className === "overlay", "Help overlay did not open");

console.log("Smoke tests passed.");
