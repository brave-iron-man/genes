import React, { Component } from "react";
import { Collapse, Icon } from "antd";
import "../../style/printPreview";

const { Panel } = Collapse;
const customPanelStyle = {
  border: 0,
  overflow: "hidden",
  fontSize: "14px",
  fontFamily: "PingFang-SC-Bold,PingFang-SC",
  fontWeight: "bold",
  color: "rgba(0,0,0,0.6)",
  width: "99%"
};

class PrintPreview extends Component {
  constructor(props) {
    super(props);
    this.state = {
      contentArr: [],
      titleArr: [],
      titleData: [
        {
          title: "2.1 生物学信息分析",
          key: "first_node",
          children: [
            {
              title: "序列去噪或聚类",
              key: "first_node_one"
            },
            {
              title: "DADA2序列去噪",
              key: "first_node_two"
            },
            {
              title: "序列长度分布统计",
              key: "first_node_three"
            },
            {
              title: "物种分类学注释",
              key: "first_node_four"
            },
            {
              title: "构建系统发育树",
              key: "first_node_five"
            },
            {
              title: "ASV/OTU表抽平",
              key: "first_node_six"
            }
          ]
        },
        {
          title: "2.2 物种组成分析",
          key: "second_node",
          children: [
            {
              title: "分类单元数统计",
              key: "second_node_one"
            },
            {
              title: "分类学组成分析",
              key: "second_node_two"
            },
            {
              title: "分类等级树图",
              key: "second_node_three"
            },
            {
              title: "GraPhlAn可视化展示",
              key: "second_node_four"
            },
            {
              title: "Krona交互示展示",
              key: "second_node_five"
            }
          ]
        },
        {
          title: "2.3 Alpha多样性分析",
          key: "third_node",
          children: [
            {
              title: "Alpha多样性指数",
              key: "third_node_one"
            },
            {
              title: "稀疏曲线",
              key: "third_node_two"
            },
            {
              title: "物种积累曲线",
              key: "third_node_three"
            },
            {
              title: "丰度等级曲线",
              key: "third_node_four"
            }
          ]
        },
        {
          title: "2.4 Beta多样性分析",
          key: "fourth_node",
          children: [
            {
              title: "距离矩阵与PCoA分析",
              key: "fourth_node_one"
            },
            {
              title: "NMDS分析",
              key: "fourth_node_two"
            },
            {
              title: "UPGMA聚类分析",
              key: "fourth_node_three"
            },
            {
              title: "组间差异显著性分析",
              key: "fourth_node_four"
            },
            {
              title: "Adonis差异分析",
              key: "fourth_node_five"
            }
          ]
        },
        {
          title: "2.5 物种差异分析与标志物种",
          key: "fifth_node",
          children: [
            {
              title: "ASV/OTU韦恩图",
              key: "fifth_node_one"
            },
            {
              title: "物种组成热图",
              key: "fifth_node_two"
            },
            {
              title: "PCA分析",
              key: "fifth_node_three"
            },
            {
              title: "MetagenomeSeq分析",
              key: "fifth_node_four"
            },
            {
              title: "LEfSe分析",
              key: "fifth_node_five"
            },
            {
              title: "OPLS-DA分析",
              key: "fifth_node_six"
            },
            {
              title: " 随机森林分析",
              key: "fifth_node_seven"
            }
          ]
        },
        {
          title: "2.6 关联网络分析",
          key: "sixth_node",
          children: [
            {
              title: "关联网络的构建",
              key: "sixth_node_one"
            },
            {
              title: "拓扑指数与hubs物种",
              key: "sixth_node_two"
            },
            {
              title: "优势物种子网络展示",
              key: "sixth_node_three"
            },
            {
              title: "MetagenomeSeq分析",
              key: "sixth_node_four"
            }
          ]
        },
        {
          title: "2.7 功能潜能预测",
          key: "seventh_node",
          children: [
            {
              title: "PICRUSt2分析",
              key: "seventh_node_one"
            },
            {
              title: "功能单元PCoA分析",
              key: "seventh_node_two"
            },
            {
              title: "代谢通路统计",
              key: "seventh_node_three"
            },
            {
              title: "代谢通路差异分析",
              key: "seventh_node_four"
            },
            {
              title: "差异通路的物种组成",
              key: "seventh_node_five"
            }
          ]
        }
      ]
    };
  }

  componentDidMount() {
    const that = this;
    const { contentArr, titleArr } = this.state;
    window.onscroll = function() {
      that.scrollHandle();
    };
    for (let i = 0; i < 30; i++) {
      let items = {};
      let items_title = {};
      items["key"] = "key" + i;
      items["name"] = "name" + i;
      items_title["key"] = "key" + i;
      items_title["name"] = "name" + i;
      items_title["color"] = "#000000";
      contentArr.push(items);
      titleArr.push(items_title);
    }
    this.setState(
      {
        contentArr: contentArr,
        titleArr: titleArr
      },
      () => {
        const nodeList = document.querySelectorAll(".left-contents > p");
        const nodeListId = [];
        nodeList.forEach(item => {
          nodeListId.push(item.getAttribute("id"));
        });
        this.state.nodeListId = nodeListId;
      }
    );
  }

  scrollHandle() {
    const rightContents = document.querySelector(".right-contents");
    if (rightContents !== null) {
      const scrollY = window.scrollY;
      // if (scrollY > 0) {
      //   rightContents.style.transition = "top 0.5s";
      //   rightContents.style.top = 0;
      // } else {
      //   rightContents.style.transition = "top 0.25s";
      //   rightContents.style.top = "94px";
      // }

      let nodeListId = this.state.nodeListId;
      let titleArr = this.state.titleArr;
      this.state.scrollY = scrollY;

      for (let i = 0; i < nodeListId.length; i++) {
        let nodes = document.querySelector(`#${nodeListId[i]}`);
        if (
          Number.parseInt(nodes.offsetTop) - scrollY < 600 &&
          Number.parseInt(nodes.offsetTop) - scrollY >= 0
        ) {
          for (let j = 0; j < titleArr.length; j++) {
            if (i === j) {
              titleArr[j]["color"] = "#1D6AF2";
            } else {
              titleArr[j]["color"] = "#000000";
            }
          }
          this.setState({
            titleArr: titleArr
          });
        }
      }
    }
  }

  scrollClick = value => {
    const nodeItem = document.querySelector(`#${value}`);
    window.scrollTo({
      top: nodeItem.offsetTop - 94,
      behavior: "smooth"
    });
  };

  collapseChange = key => {
    console.log(key);
  };

  render() {
    const { titleData } = this.state;
    return (
      <div className="print-preview-container" id="print-preview-container">
        <div className="top-title">微生物群落多样性组成谱研究报告</div>
        <div className="top-height"></div>
        <div className="body-content">
          <div className="content-container">
            <div className="left-contents">
              {/* {this.state.contentArr.map(item => {
                return (
                  <p key={item.key} id={item.key}>
                    {item.name}
                  </p>
                );
              })} */}
            </div>
            <div className="right-contents" id="title-list">
              {/* {this.state.titleArr.map(item => {
                return (
                  <p
                    key={item.key}
                    style={{ color: item.color }}
                    onClick={() => {
                      this.scrollClick(item.key);
                    }}
                  >
                    {item.name}
                  </p>
                );
              })} */}

              <Collapse
                bordered={false}
                defaultActiveKey={["first_title", "second_title"]}
                expandIcon={({ isActive }) => (
                  <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                )}
                onChange={this.collapseChange}
              >
                <Panel
                  header="1. 项目整体流程概况"
                  key="first_title"
                  style={customPanelStyle}
                >
                  <div className="panel-container">
                    <div className="panel-list">
                      <p>项目信息</p>
                      <p>分析流程</p>
                    </div>
                  </div>
                </Panel>
                <Panel
                  header="2. 项目分析结果"
                  key="second_title"
                  style={customPanelStyle}
                >
                  <div className="panel-container">
                    {titleData.map((item, index) => {
                      return (
                        <div className="panel-item" key={item.key + index}>
                          <div
                            className="item-title"
                            key={item.key}
                            id={item.key}
                          >
                            {item.title}
                          </div>
                          <div className="panel-list">
                            {item.children.map(items => {
                              return (
                                <p key={items.key} id={items.key}>
                                  {items.title}
                                </p>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </Panel>
              </Collapse>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default PrintPreview;
