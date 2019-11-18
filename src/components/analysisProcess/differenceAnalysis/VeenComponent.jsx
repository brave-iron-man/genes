import React, { Component } from "react";
import { Tabs, Icon, Collapse, Radio } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont } from "../../common/IconFontComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import { customPanelStyle } from "../../../utils/utils";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class VeenComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      radioValue: 1,
      radioStyle: 1,
      selected: [true, false],
      collapseData: [
        {
          title: "功能简介",
          content:
            "为研究不同的样本(组)间有哪些物种是共有的，哪些是独有的，使用韦恩图来进行群落分析。 使用ASV/OTU丰度表制作韦恩图，根据其在各样本(组)间的有无情况分别统计各个集合的成员数，也就是各个样本(组)独有的，以及样本间共有的ASV/OTU的个数(注意不是丰度值)。当样本(组)数小于等于5时，绘制韦恩图；当样本(组)数大于5时，绘制花瓣图。"
        },
        {
          title: "图表注解",
          content: {
            graphic_annotation:
              "每个椭圆代表一个样本(组)，椭圆间的重叠区域指示样本(组)间的共有ASV/OTU，每个区块的数字指示该区块所包含的ASV/OTU的数目。",
            table_notes: "无"
          }
        }
      ],
      isImage: true
    };
  }

  radioChange = (name, e) => {
    this.setState({
      [name]: e.target.value
    });
  };

  selectClick = index => {
    const selected = this.state.selected;
    for (let i = 0; i < selected.length; i++) {
      if (i === index) {
        selected[i] = true;
      } else {
        selected[i] = false;
      }
    }
    this.setState({
      selected: selected
    });
  };

  downloadImage = value => {};

  submitClick = () => {};

  render() {
    const {
      collapseData,
      radioValue,
      radioStyle,
      selected,
      isImage
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="物种差异与标志物种分析"
          secondTitle="ASV/OTU韦恩图"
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
                        <img src={require("../chartImages/u4013.png")} alt="" />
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
                  <div className="no-table">
                    <img src={require("../../../image/no_data.png")} />
                    <div className="bottom-text">暂无表格数据</div>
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
                    <div className="element-detail venn-select-element">
                      <span className="form-content-label">图表类型</span>
                      <div className="image-container1">
                        <div
                          className="image-details"
                          onClick={() => this.selectClick(0)}
                        >
                          <img
                            src={require(selected[0]
                              ? "../../../image/venn-classiced.png"
                              : "../../../image/venn-classic.png")}
                          />
                        </div>
                        <div
                          className="image-details"
                          onClick={() => this.selectClick(1)}
                        >
                          <img
                            src={require(selected[1]
                              ? "../../../image/venn-sawtoothed.png"
                              : "../../../image/venn-sawtooth.png")}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="element-detail">
                      <span className="form-content-label">分类水平</span>
                      <Radio.Group
                        value={radioValue}
                        onChange={e => this.radioChange("radioValue", e)}
                      >
                        <Radio value={1}>门</Radio>
                        <Radio value={2}>科</Radio>
                      </Radio.Group>
                    </div>
                    <div className="element-detail">
                      <span className="form-content-label radio-label1">
                        显示类型
                      </span>
                      <Radio.Group
                        value={radioStyle}
                        onChange={e => this.radioChange("radioStyle", e)}
                        className="radio-container"
                      >
                        <Radio value={1}>ASV/OTU数量</Radio>
                        <Radio value={2}>ASV/OTU丰度</Radio>
                      </Radio.Group>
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
export default VeenComponent;
