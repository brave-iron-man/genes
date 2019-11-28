import React, { Component } from "react";
import { Tabs, Icon, Select, Collapse, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont } from "../../common/IconFontComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import { customPanelStyle } from "../../../utils/utils";
import store from "../../../redux/config/Store";
import Zmage from "react-zmage";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const { Option } = Select;

class HeatMapComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      clusteringMethod: "taxa",
      clusteringType: "",
      collapseData: [
        {
          title: "功能简介",
          content:
            "主坐标分析(Principal coordinates analysis，PCoA)便是一种最经典的非约束排序(Classical Multidimensional Scaling，cMDScale)分析方法(Ramette, 2007)。它通过将样本距离矩阵经过投影后，在低维度空间进行展开，并最大限度地保留原始样本的距离关系。PCoA以样本距离为整体考虑，相比于主成分分析(Principal  analysis，PCA)，更符合生态学数据特征，因此作为排序分析手段，更为推荐使用。"
        },
        {
          title: "图表注解",
          content: {
            graphic_annotation:
              "在对样本聚类的图中，样本按照物种组成数据的欧式距离(euclidean distance)进行UPGMA聚类，并根据聚类结果排列；否则则按照样本的分组或默认顺序排列。在对物种聚类的图中，默认物种按照其组成数据的Pearson 相关性系数矩阵进行UPGMA聚类，并根据聚类结果排列；否则则按照物种的在样本中的平均丰度排序。图中，红色色块代表该属在该样本中的丰度较其他样本高，蓝色色块代表该属在该样本中的丰度较其他样本低。",
            table_notes: "无"
          }
        }
      ],
      isImage: true,
      png_url: "",
      pdf_url: "",
      img_data: "",
      reSet: false
    };
  }

  componentDidMount() {
    this.state.project_id = store.getState().paramData.param_data.project_id;
    let param = {
      project_id: store.getState().paramData.param_data.project_id,
      data_type: this.state.clusteringType,
      cluster: this.state.clusteringMethod
    };
    this.dataFromRequest(param);
  }

  dataFromRequest = param => {
    handleFetchPostJson(processApi.heatmapApi, param).then(res => {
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
        this.setState({
          img_data: "",
          png_url: "",
          pdf_url: ""
        });
        message.error(res.data.message);
      }
    });
  };

  selectChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  submitClick = () => {
    let param = {
      project_id: this.state.project_id,
      data_type: this.state.clusteringType,
      cluster: this.state.clusteringMethod
    };
    this.dataFromRequest(param);
  };

  render() {
    const {
      collapseData,
      clusteringType,
      clusteringMethod,
      isImage,
      png_url,
      pdf_url,
      img_data,
      reSet
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="物种差异与标志物种分析"
          secondTitle="物种组成热图"
        />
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
                      <span className="form-content-label">数据类型</span>
                      <Select
                        defaultValue={clusteringType}
                        onChange={value =>
                          this.selectChange("clusteringType", value)
                        }
                      >
                        <Option value="">样品数据</Option>
                        <Option value="_g">组数据</Option>
                      </Select>
                    </div>
                    <div className="element-detail">
                      <span className="form-content-label">聚类方式</span>
                      <Select
                        defaultValue={clusteringMethod}
                        onChange={value =>
                          this.selectChange("clusteringMethod", value)
                        }
                      >
                        <Option value="taxa">行聚类</Option>
                        <Option value="both">行列聚类</Option>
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
export default HeatMapComponent;
