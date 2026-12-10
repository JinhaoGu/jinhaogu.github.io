const canvas = document.querySelector("#graph-canvas");
const context = canvas.getContext("2d");

if (context) {
  const leftNodes = [[86, 171], [152, 68], [261, 79], [314, 167], [226, 246], [124, 246]];
  const rightNodes = [[478, 162], [545, 68], [653, 80], [710, 160], [625, 244], [525, 251], [735, 260]];
  const leftEdges = [[0, 1], [0, 5], [1, 2], [1, 4], [2, 3], [3, 4], [4, 5]];
  const rightEdges = [...leftEdges, [3, 6]];

  function drawSegment(start, end) {
    context.beginPath();
    context.moveTo(...start);
    context.lineTo(...end);
    context.stroke();
  }

  function drawGraph(nodes, edges) {
    const unmatchedIndex = leftNodes.length;
    context.lineWidth = 3;
    for (const [first, second] of edges) {
      context.strokeStyle = second === unmatchedIndex ? "#a36a28" : "#567864";
      drawSegment(nodes[first], nodes[second]);
    }
    for (const [index, [x, y]] of nodes.entries()) {
      const unmatched = index === unmatchedIndex;
      context.beginPath();
      context.arc(x, y, 11, 0, 2 * Math.PI);
      context.fillStyle = unmatched ? "#fbfcf9" : "#2f7057";
      context.fill();
      context.strokeStyle = unmatched ? "#a36a28" : "#fbfcf9";
      context.stroke();
    }
  }

  context.strokeStyle = "#7a9e88";
  context.lineWidth = 2;
  context.setLineDash([5, 8]);
  leftNodes.forEach((point, index) => drawSegment(point, rightNodes[index]));
  context.setLineDash([]);
  drawGraph(leftNodes, leftEdges);
  drawGraph(rightNodes, rightEdges);
  canvas.closest("figure").hidden = false;
}
