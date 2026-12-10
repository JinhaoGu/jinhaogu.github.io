const canvas = document.querySelector("#graph-canvas");
const context = canvas.getContext("2d");

if (context) {
  const leftNodes = [[69, 228], [149, 107], [278, 111], [338, 244], [231, 334], [118, 360]];
  const rightNodes = [[458, 220], [531, 100], [655, 112], [722, 224], [629, 325], [507, 357], [728, 365]];
  const leftEdges = [[0, 1], [0, 5], [1, 2], [1, 4], [2, 3], [3, 4], [4, 5]];
  const rightEdges = [[0, 1], [0, 5], [1, 2], [1, 4], [2, 3], [3, 4], [3, 6], [4, 5]];
  const colors = ["#bbb0ff", "#d6c9fe", "#a8d6ff", "#b3e4d7", "#dcc4ff", "#9eaefa", "#ffc480"];

  function drawSegment(start, end) {
    context.beginPath();
    context.moveTo(...start);
    context.lineTo(...end);
    context.stroke();
  }

  function drawGraph(nodes, edges) {
    context.lineWidth = 3;
    for (const [first, second] of edges) {
      context.strokeStyle = second === 6 ? "#ffc480" : "#9486c5";
      drawSegment(nodes[first], nodes[second]);
    }
    for (const [index, [x, y]] of nodes.entries()) {
      context.beginPath();
      context.arc(x, y, index === 6 ? 13 : 12, 0, 2 * Math.PI);
      context.fillStyle = index === 6 ? "#25213c" : colors[index];
      context.fill();
      context.strokeStyle = colors[index];
      context.stroke();
    }
  }

  context.strokeStyle = "#8173ac";
  context.lineWidth = 2;
  context.setLineDash([6, 10]);
  leftNodes.forEach((point, index) => drawSegment(point, rightNodes[index]));
  context.setLineDash([]);
  drawGraph(leftNodes, leftEdges);
  drawGraph(rightNodes, rightEdges);

  context.fillStyle = "#dfd8f5";
  context.font = "24px system-ui, sans-serif";
  context.textAlign = "center";
  context.fillText("Graph X", 202, 432);
  context.fillText("Graph Y", 593, 432);
}
