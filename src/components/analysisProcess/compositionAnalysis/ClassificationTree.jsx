import React, { Component } from "react";
import { Tabs, Icon, Select, Collapse, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont } from "../../common/IconFontComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import store from "../../../redux/config/Store";
import { customPanelStyle } from "../../../utils/utils";
import Zmage from "react-zmage";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Option } = Select;
const { Panel } = Collapse;

class ClassificationTree extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      abundanceThreshold: "0.0005",
      collapseData: [
        {
          title: "功能简介",
          content:
            "绘制微生物分类等级树并将每个taxa节点的分组的丰度数据以饼图的形式添加到图中。由于一些样本中的分类单元极多，我们默认设置相对丰度0.1%，0.5%，0.05%为阈值，只展示同分类水平下相对丰度大于这些阈值的taxa节点。"
        },
        {
          title: "图表注解",
          content: {
            graphic_annotation:
              "在分类等级树各分枝节点的饼图(阈值0.05%)，展示了该分类单元在各样本/分组中的组成比例，扇形面积越大，表明该分类单元在对应样本/分组中的丰度越高",
            table_notes: "无"
          }
        }
      ],
      isImage: true,
      img_data: "",
      png_url: "",
      pdf_url: "",
      reSet: false
    };
  }

  componentDidMount() {
    this.state.project_id = store.getState().paramData.param_data.project_id;
    let param = {
      project_id: store.getState().paramData.param_data.project_id,
      abundance_value: this.state.abundanceThreshold
    };
    this.dataFromRequest(param);
  }

  dataFromRequest = param => {
    handleFetchPostJson(processApi.taxTree, param).then(res => {
      if (res.data && res.data.code === 2000) {
        this.setState(
          {
            img_data: res.data.img_data,
            png_url: res.data.png_url,
            pdf_url: res.data.pdf_url,
            reSet: true
          },
          () => {
            this.state.reSet = false;
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  };

  selectChange = value => {
    this.setState({
      abundanceThreshold: value
    });
  };

  submitClick = () => {
    let param = {
      project_id: this.state.project_id,
      abundance_value: this.state.abundanceThreshold
    };
    this.dataFromRequest(param);
  };

  render() {
    const {
      collapseData,
      abundanceThreshold,
      isImage,
      png_url,
      pdf_url,
      img_data,
      reSet
    } = this.state;
    return (
      <div className="analysis-container">
        <HeaderComponent firstTitle="物种组成分析" secondTitle="分类等级树图" />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <Tabs defaultActiveKey="firstTab" onChange={this.callback}>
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
                key="firstTab"
              >
                <div className="project-overview">
                  {img_data !== "" && (
                    <DownloadComponent
                      png_url={png_url}
                      pdf_url={pdf_url}
                      reSet={reSet}
                    />
                  )}
                  <div className="image-container">
                    {isImage ? (
                      <div className="image">
                        <Zmage src={img_data} />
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
                key="secondTab"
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
                    <div className="element-detail">
                      <span className="form-content-label">丰度阈值</span>
                      <Select
                        defaultValue={abundanceThreshold}
                        onChange={this.selectChange}
                      >
                        <Option value="0.0005">0.0005</Option>
                        <Option value="0.001">0.001</Option>
                        <Option value="0.005">0.005</Option>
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

export default ClassificationTree;
