import React from "react";
import * as d3 from "d3";
import { dataSource } from "./dataSource";
import { saveAs } from "file-saver";
import "./HeatMap.less";

var data1 = require("./data1.json");
var data2 = require("./data2.json");

var backup_xLines = [];
var backup_yLines = [];

class TreeHeatmap extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      width: 1500,
      height: 300,
      margin: {
        top: 50,
        left: 50,
        bottom: 50,
        right: 50
      },
      gridSize: 40,
      colors: ["#000000", "#00CD00", "	#FF0000"],
      xLines: [
        "1a",
        "2a",
        "3a",
        "4a",
        "5a",
        "6a",
        "7a",
        "8a",
        "9a",
        "10a",
        "11a",
        "12a"
      ],
      yLines: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]
    };
  }
  componentDidMount() {
    this.createHeatMap();
  }

  createHeatMap = () => {
    var that = this;
    /*
    
      横向树状图所需要的变量
    
    **/
    const yLines_treeRoot = d3.hierarchy(data1);
    d3.tree(yLines_treeRoot);
    //nodes
    const yLines_nodes = yLines_treeRoot.descendants();
    //links
    const yLines_links = yLines_treeRoot.links();

    const yLines_depthArr = [];
    let yLines_depthNum,
      i1 = 0,
      yLines_new_depthArr;

    yLines_nodes.forEach(item => {
      yLines_depthArr.push(item.depth);
    });

    yLines_depthNum = Math.max.apply(null, yLines_depthArr);
    let toRight = yLines_depthNum * 10;

    /**
     * 
      纵向树状图所需要的变量
     * 
     * 
     */

    const xLines_treeRoot = d3.hierarchy(data2);
    d3.tree(xLines_treeRoot);
    //nodes
    const xLines_nodes = xLines_treeRoot.descendants();
    //links
    const xLines_links = xLines_treeRoot.links();

    const xLines_depthArr = [];
    let xLines_depthNum,
      i2 = 0,
      xLines_new_depthArr;

    xLines_nodes.forEach(item => {
      xLines_depthArr.push(item.depth);
    });

    xLines_depthNum = Math.max.apply(null, xLines_depthArr);
    let toBottom = xLines_depthNum * 10;
    /****************88
     *
     *
     
     
     ***/

    const {
      yLines,
      xLines,
      width,
      height,
      margin,
      gridSize,
      colors
    } = this.state;
    const svg = d3
      .select(".charts")
      .append("svg")
      .attr("id", "heatmap_chart")
      .attr("width", width)
      .attr("height", height)
      .attr("transform", `translate(${margin.left},${margin.top})`);

    svg
      .selectAll(".yLabels")
      .data(yLines)
      .enter()
      .append("text")
      .text(d => {
        return d;
      })
      .attr("x", xLines.length * gridSize + 5 + toRight)
      .attr("y", (d, i) => {
        return (i + 1) * gridSize - gridSize / 3 + toBottom;
      })
      .style("text-anchor", "start")
      .attr("class", "mono axis-workweek");
    svg
      .selectAll(".xLabels")
      .data(xLines)
      .enter()
      .append("text")
      .text(d => {
        return d;
      })
      .attr("x", (d, i) => {
        return i * gridSize + gridSize / 4 + toRight;
      })
      .attr("y", yLines.length * gridSize + gridSize / 2 + toBottom)
      .style("text-anchor", "start")
      .attr("class", "mono axis-workweek");

    //数据的三个重要的值

    const data_tip = [
      d3.min(dataSource, d => {
        return d.value;
      }),
      d3.median(dataSource, d => {
        return d.value;
      }),
      d3.max(dataSource, d => {
        return d.value;
      })
    ];

    const colorScale = d3
      .scaleLinear()
      .domain(data_tip)
      .range(colors);

    const allColors = [];
    dataSource
      .sort((a, b) => {
        return a.value - b.value;
      })
      .forEach(item => {
        allColors.push(colorScale(item.value));
      });

    const cards = svg.selectAll(".hour").data(dataSource, d => {
      return d.day + ":" + d.hour;
    });

    cards
      .enter()
      .append("rect")
      .attr("class", d => {
        return `xLines${xLines.indexOf(d.hour) * gridSize +
          toRight} yLines${yLines.indexOf(d.day) * gridSize + toBottom}`;
      })
      .attr("x", d => {
        return xLines.indexOf(d.hour) * gridSize + toRight;
      })
      .attr("y", d => {
        return yLines.indexOf(d.day) * gridSize + toBottom;
      })
      .attr("id", d => {
        return d.value;
      })
      .attr("width", gridSize)
      .attr("height", gridSize)
      .style("cursor", "pointer")
      .on("mouseover", function(e) {
        d3.selectAll(`.xLines${d3.select(this).attr("x")}`).style(
          "opacity",
          "0.4"
        );
        d3.selectAll(`.yLines${d3.select(this).attr("y")}`).style(
          "opacity",
          "0.4"
        );
        d3.select(".tips-content")
          .style("display", "block")
          .style(
            "left",
            (xLines.indexOf(e.hour) + 1) * gridSize +
              margin.left +
              toRight +
              "px"
          )
          .style(
            "top",
            (yLines.indexOf(e.day) + 1) * gridSize +
              margin.top +
              toBottom +
              "px"
          );
        d3.select(".data-tips").text(e.day);
        d3.select(".hour-tips").text(e.hour);
        d3.select(".value-tips").text(e.value);
      })
      .on("mouseout", function(e) {
        d3.select(".tips-content").style("display", "none");
        d3.selectAll(`.xLines${d3.select(this).attr("x")}`).style(
          "opacity",
          "1"
        );
        d3.selectAll(`.yLines${d3.select(this).attr("y")}`).style(
          "opacity",
          "1"
        );
      })
      .style("fill", d => {
        return colorScale(d.value);
      });

    const legend = svg.selectAll(".legend").data(allColors, d => {
      return d;
    });

    const legend_text = svg.selectAll(".ledens_text").data(data_tip, d => {
      return d;
    });

    legend
      .enter()
      .append("g")
      .attr("class", "legend")
      .append("rect")
      .attr("x", xLines.length * gridSize + 50 + toRight)
      .attr("y", function(d, i) {
        return i * 2 + toBottom;
      })
      .attr("width", 10)
      .attr("height", 2)
      .style("fill", function(d, i) {
        return allColors[i];
      });

    legend_text
      .enter()
      .append("g")
      .append("text")
      .attr("class", "legend_text mono")
      .text(d => {
        return d;
      })
      .attr("x", xLines.length * gridSize + 70 + toRight)
      .attr("y", (d, i) => {
        if (i === 0) {
          return allColors.indexOf(colorScale(d)) * 2 + toBottom + 10;
        } else if (i === 1) {
          return allColors.indexOf(colorScale(d)) * 2 + toBottom;
        } else {
          return allColors.indexOf(colorScale(d)) * 2 + toBottom - 2;
        }
      });

    /*
    
  
  横向树状图

  
  */

    /*
    
  
  横向树状图

  
  */

    let yLines_num = [];
    yLines.forEach((item, index) => {
      yLines_num.push({
        name: item,
        num: gridSize / 2 + index * gridSize
      });
    });

    yLines_new_depthArr = Array.from(new Set(yLines_depthArr)).sort((a, b) => {
      return b - a;
    });

    const transverse_tree = svg.append("g").attr("class", "transverse");

    transverse_tree.selectAll(".transverse").data(yLines_nodes, d => {
      return d.id || (d.id = ++i1);
    });

    //数据中添加标识 判断是否需要计算
    this.signMethod(yLines_nodes);

    //树的深度每层乘以一定的系数
    yLines_nodes.forEach(item => {
      backup_yLines.push({
        id: "yLines_" + item.id,
        name: item.data.name,
        isClick: false
      });
      if (item.children) {
        if (item.depth === 1) {
          item.y = 2;
        } else if (item.depth === 0) {
          item.y = 0;
        } else {
          item.y = item.depth * 10;
        }
      } else {
        item.y = yLines_depthNum * 10;
      }
    });

    const outsideArr1 = [];
    function getOutsideArr1(obj) {
      obj.forEach(item => {
        if (item.children) {
          getOutsideArr1(item.children);
        } else {
          outsideArr1.push(item.name);
        }
      });
    }

    getOutsideArr1(data1.children);

    const outsideX1 = [];
    outsideArr1.forEach(item => {
      yLines_num.forEach(data => {
        if (item === data.name) {
          outsideX1.push({
            name: item,
            x: data.num + toBottom
          });
        }
      });
    });

    yLines_nodes.forEach(item => {
      outsideX1.forEach(data => {
        if (item.data.name === data.name) {
          item["x"] = data.x;
        }
      });
    });

    yLines_new_depthArr.forEach(data => {
      yLines_nodes.forEach(item => {
        if (item.children) {
          if (data === item.depth) {
            let childrenArr = item.children;
            item["x"] =
              (childrenArr[childrenArr.length - 1]["x"] - childrenArr[0]["x"]) /
                2 +
              childrenArr[0]["x"];
          }
        }
      });
    });

    transverse_tree
      .selectAll("path.links")
      .data(yLines_links, function(d) {
        return d.target.id;
      })
      .enter()
      .insert("path", "g")
      .attr("id", d => {
        return `yLines_${d.target.id}`;
      })
      .attr("class", "links")
      .attr("d", this.funLine)
      .on("click", function() {
        const self = this;
        that.mouseOperation(yLines_nodes, self, "click", "yLines");
      });

    /**
     *
     *
     *
     * 纵向树状图
     */

    let xLines_num = [];
    xLines.forEach((item, index) => {
      xLines_num.push({
        name: item,
        num: gridSize / 2 + index * gridSize
      });
    });

    xLines_new_depthArr = Array.from(new Set(xLines_depthArr)).sort((a, b) => {
      return b - a;
    });

    const portrait_tree = svg.append("g").attr("class", "portrait");

    portrait_tree.selectAll(".portrait").data(xLines_nodes, d => {
      return d.id || (d.id = ++i2);
    });

    //数据中添加标识 判断是否需要计算
    this.signMethod(xLines_nodes);

    //树的深度每层乘以一定的系数
    xLines_nodes.forEach(item => {
      backup_xLines.push({
        id: "xLines_" + item.id,
        name: item.data.name,
        isClick: false
      });
      if (item.children) {
        if (item.depth === 1) {
          item.y = 2;
        } else if (item.depth === 0) {
          item.y = 0;
        } else {
          item.y = item.depth * 10;
        }
      } else {
        item.y = xLines_depthNum * 10;
      }
    });

    const outsideArr2 = [];
    function getOutsideArr2(obj) {
      obj.forEach(item => {
        if (item.children) {
          getOutsideArr2(item.children);
        } else {
          outsideArr2.push(item.name);
        }
      });
    }

    getOutsideArr2(data2.children);

    const outsideX2 = [];
    outsideArr2.forEach(item => {
      xLines_num.forEach(data => {
        if (item === data.name) {
          outsideX2.push({
            name: item,
            x: data.num + toRight
          });
        }
      });
    });

    xLines_nodes.forEach(item => {
      outsideX2.forEach(data => {
        if (item.data.name === data.name) {
          item["x"] = data.x;
        }
      });
    });

    xLines_new_depthArr.forEach(data => {
      xLines_nodes.forEach(item => {
        if (item.children) {
          if (data === item.depth) {
            let childrenArr = item.children;
            item["x"] =
              (childrenArr[childrenArr.length - 1]["x"] - childrenArr[0]["x"]) /
                2 +
              childrenArr[0]["x"];
          }
        }
      });
    });

    portrait_tree
      .selectAll("path.links")
      .data(xLines_links, d => {
        return d.target.id;
      })
      .enter()
      .insert("path", "g")
      .attr("id", d => {
        return `xLines_${d.target.id}`;
      })
      .attr("class", "links")
      .attr("d", this.funLine2)
      .on("click", function() {
        const self = this;
        that.mouseOperation(xLines_nodes, self, "click", "xLines");
      });
  };

  mouseOperation = (nodes_arr, self, event, lines_tip) => {
    const now_id_item = nodes_arr.filter(items => {
      return `${lines_tip}_${items.id}` === d3.select(self).attr("id");
    })[0];
    const id_arr = [];
    const all_arr = [];
    const selectedX = [];
    const selectedY = [];
    this.getAllChildrenMethod(now_id_item.parent, id_arr, lines_tip);
    backup_xLines.forEach(item => {
      if (item.isClick) {
        selectedX.push(item);
      }
    });

    backup_yLines.forEach(item => {
      if (item.isClick) {
        selectedY.push(item);
      }
    });

    if (lines_tip === "xLines") {
      let isSame = this.arrMethod(selectedX, id_arr);
      id_arr.forEach(item => {
        backup_xLines.forEach(data => {
          if (id_arr.length === selectedX.length && isSame) {
            if (item.id === data.id) {
              item.isClick = data.isClick;
            }
          } else {
            item.isClick = false;
            data.isClick = false;
          }
        });
      });
    } else {
      let isSamey = this.arrMethod(selectedY, id_arr);
      id_arr.forEach(item => {
        backup_yLines.forEach(data => {
          if (id_arr.length === selectedY.length && isSamey) {
            if (item.id === data.id) {
              item.isClick = data.isClick;
            }
          } else {
            item.isClick = false;
            data.isClick = false;
          }
        });
      });
    }

    nodes_arr.forEach(item => {
      all_arr.push({
        id: (lines_tip === "xLines" ? "xLines_" : "yLines_") + item.id,
        name: item.data.name
      });
    });

    const set = id_arr.map(item => {
      return item.id;
    });
    const resArr = all_arr.filter(item => !set.includes(item.id));
    resArr.forEach(item => {
      item["isClick"] = false;
    });

    id_arr.forEach(item => {
      if (lines_tip === "xLines") {
        if (item.isClick) {
          d3.select(`#${item.id}`).attr("class", "links");
          backup_xLines.forEach(data => {
            if (item.id === data.id) {
              data.isClick = false;
            }
          });
        } else {
          d3.select(`#${item.id}`).attr("class", "links_select");
          backup_xLines.forEach(data => {
            if (item.id === data.id) {
              data.isClick = true;
            }
          });
        }
      } else {
        if (item.isClick) {
          d3.select(`#${item.id}`).attr("class", "links");
          backup_yLines.forEach(data => {
            if (item.id === data.id) {
              data.isClick = false;
            }
          });
        } else {
          d3.select(`#${item.id}`).attr("class", "links_select");
          backup_yLines.forEach(data => {
            if (item.id === data.id) {
              data.isClick = true;
            }
          });
        }
      }
    });

    resArr.forEach(item => {
      d3.select(`#${item.id}`).attr("class", "links");
    });
  };

  //判断数组是否相同
  arrMethod = (arr1, arr2) => {
    const new_arr1 = [];
    const new_arr2 = [];
    arr1.forEach(item => {
      new_arr1.push(item.id);
    });
    arr2.forEach(item => {
      new_arr2.push(item.id);
    });
    if (new_arr1.sort().toString() === new_arr2.sort().toString()) {
      return true;
    } else {
      return false;
    }
  };

  getAllChildrenMethod = (obj, id_arr, lines_tip) => {
    if (Object.prototype.toString.call(obj) === "[object Array]") {
      obj.forEach(item => {
        id_arr.push({
          id: (lines_tip === "xLines" ? "xLines_" : "yLines_") + item.id,
          name: item.data.name,
          isClick: false
        });
        if (item.children) {
          this.getAllChildrenMethod(item.children, id_arr, lines_tip);
        }
      });
    } else {
      if (obj.children) {
        this.getAllChildrenMethod(obj.children, id_arr, lines_tip);
      }
    }
  };

  signMethod = arr => {
    arr.forEach(item => {
      if (item.children) {
        this.signMethod(item.children);
        item.children.forEach(d => {
          if (d.depth > 1 && d.children) {
            d.parent.children.forEach(data => {
              data["isChildren"] = true;
            });
          }
        });
      }
    });
  };

  funLine = obj => {
    //路径 根据节点坐标绘制path的路径
    var s = obj.source;
    var t = obj.target;
    if (t.isChildren) {
      return `M${s.y},${s.x}L${s.y + 10},${s.x}L${s.y + 10},${t.x}L${t.y},${
        t.x
      }`;
    } else {
      return `M${s.y},${s.x}L${s.y + (t.y - s.y) / 2},${s.x}L${s.y +
        (t.y - s.y) / 2},${t.x}L${t.y},${t.x}`;
    }
  };

  funLine2 = obj => {
    //路径 根据节点坐标绘制path的路径
    var s = obj.source;
    var t = obj.target;
    if (t.isChildren) {
      return `M${s.x},${s.y}L${s.x},${s.y + 10}L${t.x},${s.y + 10}L${t.x},${
        t.y
      }`;
    } else {
      return `M${s.x},${s.y}L${s.x},${s.y + (t.y - s.y) / 2}L${t.x},${s.y +
        (t.y - s.y) / 2}L${t.x},${t.y}`;
    }
  };

  svg2img = () => {
    var svg = document.querySelector("#heatmap_chart");
    var xml = new XMLSerializer().serializeToString(svg);
    var svg64 = btoa(xml); //for utf8: btoa(unescape(encodeURIComponent(xml)))
    var b64start = "data:image/svg+xml;base64,";
    var image64 = b64start + svg64;
    return image64;
  };

  clickButton = () => {
    var img = new Image();
    img.src = this.svg2img();
    var canvas = document.createElement("canvas");
    canvas.width = 1000;
    canvas.height = 1000;
    var ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, 1000, 1000);
    setTimeout(function() {
      var data = canvas.toDataURL("image/png");
      var a = document.createElement("a");
      a.href = data; //将画布内的信息导出为png图片数据
      a.download = "logo.png"; //设定下载名称
      a.click(); //点击触发下载
    }, 1000);
  };

  render() {
    return (
      <div className="chart-container" id="help-div">
        <div className="charts">
          <div className="tips-content">
            <div>
              <span>data</span>
              <span className="data-tips"></span>
            </div>
            <div>
              <span>hour</span>
              <span className="hour-tips"></span>
            </div>
            <div>
              <span>value</span>
              <span className="value-tips"></span>
            </div>
          </div>
        </div>
        {/* <button onClick={this.clickButton}>click</button> */}
      </div>
    );
  }
}

export default TreeHeatmap;
