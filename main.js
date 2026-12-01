let data;

const renderVisualization = () => {
    const containerWidth = document.getElementById("visualization").clientWidth;
    const containerHeight = document.getElementById("visualization").clientHeight;

    const margin = {
        top: 0 * containerHeight,
        right: 0 * containerWidth,
        bottom: 0 * containerHeight,
        left: 0 * containerWidth
    };

    const width = containerWidth - (margin.right + margin.left);
    const height = containerHeight - (margin.top + margin.bottom);

    const svg = d3.select(`#visualization`);
    const chartArea = svg.append('g')
        .attr("transform", `translate(${margin.left}, ${margin.top})`);

    const tScale = d3.scaleBand().domain(data.map(d => d.name)).range([Math.PI / 16, 31 * Math.PI / 16]);
    const rScale = {
        "build": 0.45,
        "survey": 0.47,
        "talk": 0.49,
    };
    const types = {
        "build": "Design and Build Tool",
        "survey": "Survey Papers or Tools",
        "talk": "Get Data from People",
    };

    chartArea.selectAll(".background-lines")
        .data(["build", "survey", "talk"])
        .join("path")
        .attr("transform", `translate(${width / 2},${width / 2})`)
        .attr("d", (d, i) => d3.arc()({
            innerRadius: rScale[d] * width,
            outerRadius: (rScale[d] + 0.0005) * width,
            startAngle: Math.PI / 16 - i * Math.PI / 512,
            endAngle: 31 * Math.PI / 16 + i * Math.PI / 512
        }));

    const lines = [];
    const circles = [];
    data.forEach(d => {
        d.informed.forEach(k => {
            lines.push({ start: d.name, end: k });
        });
        if (d.build) { circles.push([d.name, "build"]); }
        if (d.survey) { circles.push([d.name, "survey"]); }
        if (d.talk) { circles.push([d.name, "talk"]); }
    });

    chartArea.append('defs').append('marker')
        .attr('id', 'arrow-head')
        .attr('markerUnits', 'strokeWidth')
        .attr('refX', '1')
        .attr('refY', '2')
        .attr('markerWidth', '12')
        .attr('markerHeight', '12')
        .attr('orient', 'auto')
        .append('path')
        .attr('d', 'M0,0 L2,2 L0,4 Z')
        .attr("opacity", 1)
        .attr('fill', 'black');
    
    chartArea.selectAll(".inform-lines")
        .data(lines)
        .join("path")
        .attr("class", "inform-lines")
        .attr("transform", `translate(${width / 2},${width / 2})`)
        .attr("stroke", "black")
        .attr("stroke-width", 6)
        .attr("fill", "none")
        .attr("opacity", 0.8)
        .attr("d", d => d3.line(k => k[0], k => k[1]).curve(d3.curveBundle.beta(0.5))
        ([
            [0.4 * width * Math.cos(tScale(d.start) + 3 * tScale.bandwidth() / 4 - Math.PI / 2), 0.4 * width * Math.sin(tScale(d.start) + 3 * tScale.bandwidth() / 4 - Math.PI / 2)], 
            [0, 0], 
            [0.38 * width * Math.cos(tScale(d.end) + tScale.bandwidth() / 4 - Math.PI / 2), 0.38 * width * Math.sin(tScale(d.end) + tScale.bandwidth() / 4 - Math.PI / 2)]
        ]));

    const colourMap = {
        "Visual Analytics": "#ffed6f",
        "Visualization Literacy": "#8dd3c7",
        "Museums": "#ffffb3",
        "Multiscale": "#bebada",
        "Strava": "#fb8072",
        "Reflection": "#80b1d3",
        "Engagement": "#fdb462",
        "Paper Writing": "#b3de69",
        "Library": "#fccde5",
        "Glyphs": "#d9d9d9",
        "Reviewing": "#bc80bd",
        "Authoring": "#ccebc5"
    };

    chartArea.selectAll(".project-rect")
        .data(data)
        .join("path")
        .attr("transform", `translate(${width / 2},${width / 2})`)
        .attr("fill", d => colourMap[d.topic])
        .attr("stroke", "black")
        .attr("stroke-width", 0.5)
        .attr("d", d => d3.arc()({
            innerRadius: 0.39 * width,
            outerRadius: 0.43 * width,
            startAngle: tScale(d.name) + 0.05 * tScale.bandwidth(),
            endAngle: tScale(d.name) + 0.95 * tScale.bandwidth()
        }));

    chartArea.selectAll(".project-type")
        .data(circles)
        .join("circle")
        .attr("transform", `translate(${width / 2},${width / 2})`)
        .attr("fill", "#CC2936")
        .attr("cx", d => rScale[d[1]] * width * Math.cos(tScale(d[0]) + tScale.bandwidth() / 2 - Math.PI / 2))
        .attr("cy", d => rScale[d[1]] * width * Math.sin(tScale(d[0]) + tScale.bandwidth() / 2 - Math.PI / 2))
        .attr("r", width / 115);

    const textRadius = 0.413 * width;
    chartArea.selectAll("path.text")
        .data([null])
        .join("path")
        .attr("id", "circle-path")
        .attr("class", "text")
        .attr("stroke-width", 0)
        .attr("fill", "none")
        .attr("d", `M ${width / 2}, ${height / 2}
                    m 0,-${textRadius}
                    a ${textRadius},${textRadius} 0 0,1 0,${textRadius * 2}
                    a ${textRadius},${textRadius} 0 0,1 0,-${textRadius * 2}`);


    chartArea.selectAll("text.name")
        .data(data)
        .join("text")
        .attr("class", "name")
        .attr("font-weight", 400)
        .attr("text-multiplier", 0.42)
        .attr("text-anchor", "middle")
        .attr("dominant-baseline", "middle")
        .selectAll("textPath")
        .data(d => [d])
        .join("textPath")
        .attr("href", "#circle-path")
        .attr("startOffset", d => (100 * (1 + d.index) / (data.length + 1)) + "%")
        .text(d => d.name);

    chartArea.selectAll(".project-rect")
        .data(data)
        .join("path")
        .attr("transform", `translate(${width / 2},${width / 2})`)
        .attr("fill", "white")
        .attr("stroke", "black")
        .attr("stroke-width", 0.5)
        .attr("d", d => d3.arc()({
            innerRadius: 0.38 * width,
            outerRadius: 0.404 * width,
            startAngle: tScale(d.name) + 0.41 * tScale.bandwidth(),
            endAngle: tScale(d.name) + 0.59 * tScale.bandwidth()
        }));

    const emojiRadius = 0.39 * width;
    chartArea.selectAll("path.emoji")
        .data([null])
        .join("path")
        .attr("id", "emoji-path")
        .attr("class", "emoji")
        .attr("stroke-width", 0)
        .attr("fill", "none")
        .attr("d", `M ${width / 2}, ${height / 2}
                    m 0,-${emojiRadius}
                    a ${emojiRadius},${emojiRadius} 0 0,1 0,${emojiRadius * 2}
                    a ${emojiRadius},${emojiRadius} 0 0,1 0,-${emojiRadius * 2}`);

    const emojiMap = {
        "done": "☑️",
        "sub": "🔍",
        "prog": "🏗️",
    };

    chartArea.selectAll("text.status")
        .data(data)
        .join("text")
        .attr("class", "status")
        .attr("font-weight", 400)
        .attr("text-multiplier", 0.6)
        .attr("text-anchor", "middle")
        .attr("dominant-baseline", "middle")
        .selectAll("textPath")
        .data(d => [d])
        .join("textPath")
        .attr("href", "#emoji-path")
        .attr("startOffset", d => (100 * (1 + d.index) / (data.length + 1)) + "%")
        .text(d => emojiMap[d.status]);

    chartArea.selectAll(".type-legend")
        .data(Object.keys(rScale))
        .join("text")
        .attr("text-multiplier", 0.5)
        .attr("text-anchor", "middle")
        .attr("dominant-baseline", "middle")
        .attr("x", width / 2)
        .attr("y", d => (0.5 - rScale[d] + 0.005) * width)
        .text(d => types[d]);

    chartArea.selectAll(".topic-colour")
        .data(Object.values(colourMap))
        .join("circle")
        .attr("cx", (0.5 - 0.05) * width)
        .attr("cy", (_, i) => (0.148 + 0.03 * i) * width)
        .attr("r", width / 200)
        .attr("stroke", "black")
        .attr("stroke-width", 0.5)
        .attr("fill", d => d);

    chartArea.selectAll(".topic-legend")
        .data(Object.keys(colourMap))
        .join("text")
        .attr("text-multiplier", 0.5)
        .attr("text-anchor", "start")
        .attr("dominant-baseline", "middle")
        .attr("x", (0.5 - 0.04) * width)
        .attr("y", (_, i) => (0.15 + 0.03 * i) * width)
        .text(d => d);
};

const resizeAndRender = () => {
    d3.selectAll("#visualization > *").remove();

    renderVisualization();

    d3.selectAll("text")
        .attr("font-size", function() { return d3.select(this).attr("text-multiplier") * 0.03 * document.getElementById("visualization").clientWidth });
};

window.onresize = resizeAndRender;

Promise.all([d3.json('data/data.json')]).then(([_data]) => {
    data = _data;
    data.forEach((d, i) => d.index = i);

    resizeAndRender();
});