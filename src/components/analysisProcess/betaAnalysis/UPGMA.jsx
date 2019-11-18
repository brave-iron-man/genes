import React, { Component } from "react";
import { Tabs, Icon, Select, Collapse } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont } from "../../common/IconFontComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import { customPanelStyle } from "../../../utils/utils";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const { Option } = Select;

class UPGMA extends Component {
  constructor(props) {
    super(props);
    this.state = {
      analysisMethod: "Jaccard",
      analysisMethodOptions: [
        {
          name: "Jaccard",
          value: "Jaccard"
        },
        {
          name: "Bray-Curtis",
          value: "Bray-Curtis"
        },
        {
          name: "unweighted UniFrac",
          value: "unweighted UniFrac"
        },
        {
          name: "weighted UniFrac",
          value: "weighted UniFrac"
        }
      ],
      collapseData: [
        {
          title: "功能简介",
          content:
            "Beta多样性聚类分析中多采用层次聚类(Hierarchical clustering)的分析方法，以等级树的形式展示样本间的相似度，通过聚类树的分枝长度衡量聚类效果的好坏。与排序分析相同，聚类分析可以采用任何距离评价样本之间的相似度。常用的聚类分析方法包括非加权组平均法(Unweighted pair-group method with arithmetic means，UPGMA)、单一连接法(Single-linkage clustering)和完全连接法(Complete-linkage clustering)等等"
        },
        {
          title: "图表注解",
          content: {
            graphic_annotation:
              "样本根据彼此之间的相似度聚类，样本间的分枝长度越短，两样本越相似。该网页分三部分，第一部分“Overview”显示了当前分析使用的方法，相关参数，以及总体显著性(p-value)；第二部分“Group significance plots”展示了所有可能的分组间样本距离的箱线图，图片名及x轴标签标识了计算距离的样本组对；第三部分则展示了每对组间比较的显著性(p-value)。图中的箱形图，其边框代表上下四分位数间距(Interquartile range，IQR)，横线代表中位值，上下触须分别代表上下四分位以外的1.5倍IQR范围，圆点表示超过范围的潜在异常值。",
            table_notes: "无"
          }
        }
      ],
      isImage: true
    };
  }

  selectChange = value => {
    this.setState({
      analysisMethod: value
    });
  };

  downloadImage = value => {};

  submitClick = () => {};

  render() {
    const {
      collapseData,
      analysisMethod,
      analysisMethodOptions,
      isImage
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="Beta多样性分析"
          secondTitle="UPGMA聚类分析"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-image"
                      style={{ marginRight: "5px" }}
                    />
                    结果统计图
                  </span>
                }
                key="1"
              >
                <div className="project-overview">
                  <DownloadComponent downloadImage={this.downloadImage} />
                  <div className="image-container">
                    {isImage ? (
                      <div className="image">
                        <img src={require("../chartImages/u3423.png")} alt="" />
                      </div>
                    ) : (
                      <div>
                        <img
                          className="no-image"
                          src={require("../../../image/no_image.png")}
                        />
                        <div className="bottom-text">暂无图片</div>
                      </div>
                    )}
                  </div>
                </div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <IconFont icon="icon-form" style={{ marginRight: "5px" }} />
                    结果统计表
                  </span>
                }
                key="2"
              >
                <div className="project-overview left-process-overview">
                  <a>点击下载树文件</a>
                  <div style={{ marginTop: "20px" }}>
                    <p>
                      树文件以Newick格式保存(
                      <a
                        target="_blank"
                        rel="noopener noreferrer"
                        href="https://en.wikipedia.org/wiki/Newick_format"
                      >
                        https://en.wikipedia.org/wiki/Newick_format
                      </a>
                      )
                    </p>
                    <div>
                      可使用如下等软件打开
                      <div style={{ marginLeft: "10px" }}>
                        <p>
                          MEGA (
                          <a
                            target="_blank"
                            rel="noopener noreferrer"
                            href="http://www.megasoftware.net/"
                          >
                            http://www.megasoftware.net/
                          </a>
                          )
                        </p>
                        <p>
                          FigTree (
                          <a
                            target="_blank"
                            rel="noopener noreferrer"
                            href="http://tree.bio.ed.ac.uk/software/figtree/"
                          >
                            http://tree.bio.ed.ac.uk/software/figtree/
                          </a>
                          )
                        </p>
                        <p>
                          TopiaryExplorer ({" "}
                          <a
                            target="_blank"
                            rel="noopener noreferrer"
                            href="http://topiaryexplorer.sourceforge.net/"
                          >
                            http://topiaryexplorer.sourceforge.net/
                          </a>
                          )
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={collapseData} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <div className="element-detail">
                      <span className="form-content-label">分析方法</span>
                      <Select
                        defaultValue={analysisMethod}
                        onChange={this.selectChange}
                      >
                        {analysisMethodOptions.map(item => {
                          return (
                            <Option value={item.value} key={item.value}>
                              {item.name}
                            </Option>
                          );
                        })}
                      </Select>
                    </div>
                  </div>
                  <div className="button-container">
                    <div
                      className="form-content-button"
                      onClick={this.submitClick}
                    >
                      运行
                    </div>
                  </div>
                </div>
              </TabPane>
              <TabPane tab="图表调整" key="3">
                <div className="right-process-overview">
                  <Collapse
                    bordered={false}
                    defaultActiveKey={[]}
                    expandIcon={({ isActive }) => (
                      <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                    )}
                  >
                    <Panel
                      header="图表设置"
                      key="1"
                      style={customPanelStyle}
                    ></Panel>
                    <Panel
                      header="主标题设置"
                      key="2"
                      style={customPanelStyle}
                    ></Panel>
                    <Panel
                      header="Y轴设置"
                      key="3"
                      style={customPanelStyle}
                    ></Panel>
                    <Panel
                      header="Z轴设置"
                      key="4"
                      style={customPanelStyle}
                    ></Panel>
                  </Collapse>
                </div>
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}
export default UPGMA;
