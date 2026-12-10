const ink = "#263552";
const green = "#475da2";
const muted = "#526480";
const line = "#a5b4d1";
const amber = "#a5572b";
const white = "#f6f8ff";

function segment(context, from, to, color, dashed = false) {
  context.strokeStyle = color;
  context.lineWidth = dashed ? 1.5 : 2;
  context.setLineDash(dashed ? [5, 5] : []);
  context.beginPath();
  context.moveTo(...from);
  context.lineTo(...to);
  context.stroke();
}

function label(context, text, x, y, color = ink) {
  context.fillStyle = color;
  context.font = "16px system-ui, sans-serif";
  context.textAlign = "center";
  context.fillText(text, x, y);
}

function circle(context, x, y, color, outlined = false) {
  context.beginPath();
  context.arc(x, y, 7, 0, 2 * Math.PI);
  context.fillStyle = outlined ? white : color;
  context.fill();
  context.strokeStyle = color;
  context.lineWidth = 2;
  context.setLineDash([]);
  context.stroke();
}

function showCosts(demo, costs, unit = "") {
  for (const [key, cost] of Object.entries(costs)) {
    demo.querySelector(`[data-cost="${key}"]`).textContent = cost + unit;
  }
  const total = Object.values(costs).reduce((sum, cost) => sum + cost, 0);
  demo.querySelector("output").value = total + unit;
}

function initGraphDemo(demo) {
  const canvas = demo.querySelector("canvas");
  const context = canvas.getContext("2d");
  if (!context) return;

  const extraNode = demo.querySelector('[name="extra-node"]');
  const missingEdge = demo.querySelector('[name="missing-edge"]');
  const cutoff = 4;
  const edgePenalty = 2;
  const reference = [[56, 78], [169, 78], [113, 139]];
  const estimate = [[280, 78], [393, 78], [337, 139], [423, 142]];

  function render() {
    const hasExtra = extraNode.checked;
    const hasMissing = missingEdge.checked;
    const costs = {
      node: hasExtra ? cutoff / 2 : 0,
      edge: hasMissing ? edgePenalty : 0,
      half: hasExtra ? edgePenalty / 2 : 0,
    };

    context.clearRect(0, 0, canvas.width, canvas.height);
    label(context, "Reference", 113, 32);
    label(context, "Estimate", 339, 32);
    segment(context, [239, 49], [239, 163], line);

    segment(context, reference[0], reference[1], hasMissing ? amber : green, hasMissing);
    segment(context, reference[1], reference[2], green);
    if (!hasMissing) segment(context, estimate[0], estimate[1], green);
    segment(context, estimate[1], estimate[2], green);
    if (hasExtra) segment(context, estimate[2], estimate[3], amber);

    for (const [index, node] of reference.entries()) {
      const name = "ABC"[index];
      const [x, y] = node;
      const [estimatedX, estimatedY] = estimate[index];
      circle(context, x, y, green);
      circle(context, estimatedX, estimatedY, green);
      label(context, name, x, y + 25);
      label(context, name, estimatedX, estimatedY + 25);
    }
    if (hasExtra) {
      circle(context, ...estimate[3], amber, true);
      label(context, "D", estimate[3][0], estimate[3][1] + 25, amber);
    }

    const extraDescription = hasExtra ? "Node D is unmatched and connected to C." : "All nodes are matched.";
    const edgeDescription = hasMissing ? "Edge A–B is missing from the estimate." : "Edge A–B is present in both graphs.";
    canvas.setAttribute("aria-label", `Nodes A, B and C match between the reference and estimate. ${extraDescription} ${edgeDescription}`);
    showCosts(demo, costs);
  }

  demo.addEventListener("change", render);
  render();
  demo.querySelector(".interactive").hidden = false;
}

function initDetectionDemo(demo) {
  const canvas = demo.querySelector("canvas");
  const context = canvas.getContext("2d");
  if (!context) return;

  const offsetInput = demo.querySelector('[name="offset"]');
  const offsetValue = demo.querySelector("#offset-value");
  const missed = demo.querySelector('[name="missed"]');
  const falseDetection = demo.querySelector('[name="false"]');
  const cutoff = 4;
  const x = (position) => 132 + position * 15;
  const truth = [3, 13];
  const truthY = 55;
  const detectionY = 116;

  function drawDetection(position, color) {
    context.fillStyle = color;
    context.fillRect(x(position) - 7, detectionY - 7, 14, 14);
  }

  function render() {
    const offset = Number(offsetInput.value);
    const hasMissed = missed.checked;
    const hasFalse = falseDetection.checked;
    const costs = {
      localisation: offset,
      missed: hasMissed ? cutoff / 2 : 0,
      false: hasFalse ? cutoff / 2 : 0,
    };

    context.clearRect(0, 0, canvas.width, canvas.height);
    label(context, "Ground truth", 65, truthY + 5);
    label(context, "Detections", 65, detectionY + 5);
    segment(context, [x(0), truthY], [x(20), truthY], line);
    segment(context, [x(0), detectionY], [x(20), detectionY], line);
    segment(context, [x(truth[0]), truthY], [x(truth[0] + offset), detectionY], green, true);
    if (!hasMissed) segment(context, [x(truth[1]), truthY], [x(truth[1]), detectionY], green, true);
    circle(context, x(truth[0]), truthY, green);
    circle(context, x(truth[1]), truthY, hasMissed ? amber : green, hasMissed);
    drawDetection(truth[0] + offset, green);
    if (!hasMissed) drawDetection(truth[1], green);
    if (hasFalse) drawDetection(20, amber);

    for (const position of [0, 5, 10, 15, 20]) {
      segment(context, [x(position), 137], [x(position), 143], line);
      label(context, position === 20 ? "20 m" : String(position), x(position), 164, muted);
    }

    offsetValue.textContent = `${offset} m`;
    offsetInput.setAttribute("aria-valuetext", offsetValue.textContent);
    const secondDescription = hasMissed ? "The second object is missed." : "The second object is detected at its true position.";
    const falseDescription = hasFalse ? "There is one false detection at 20 metres." : "There are no false detections.";
    canvas.setAttribute("aria-label", `The first detection has a position offset of ${offset} m. ${secondDescription} ${falseDescription}`);
    showCosts(demo, costs, " m");
  }

  demo.addEventListener("input", render);
  render();
  demo.querySelector(".interactive").hidden = false;
}

initGraphDemo(document.querySelector("#graph-demo"));
initDetectionDemo(document.querySelector("#detection-demo"));
