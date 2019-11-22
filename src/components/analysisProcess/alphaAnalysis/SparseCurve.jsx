import React, { Component } from "react";
import { Tabs, Icon, Select, Collapse } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont } from "../../common/IconFontComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import { customPanelStyle } from "../../../utils/utils";
import store from "../../../redux/config/Store";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Option } = Select;
const { Panel } = Collapse;

class SparseCurve extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      indexType: "Chao1",
      displayCategory: "GroupA",
      collapseData: [
        {
          title: "功能简介",
          content:
            "评估微生物群落的alpha多样，本流程以Chao1 、Observed species指数表征丰富度，以Shannon 、和Simpson指数表征多样性，以Faith’s PD指数表征基于进化的多样性，以Pielou’s evenness指数表征均匀度，以Good’s coverage指数表征覆盖度。"
        },
        {
          title: "图表注解",
          content: {
            graphic_annotation:
              "每个panel对应一种alpha多样性指数,在其顶端灰色区域标识。每个panel中，横坐标为分组标签，纵坐标为相应alpha多样性指数的值。箱线图中，各符号含义如下：箱的上下端线，上下四分位数(Interquartile range，IQR)；中位线，中位数；上下边缘，最大最小内围值(1.5倍的IQR)；在上下边缘的外部的点，表示异常值。多样性指数标签下的数字为Kruskal-Wallis检验的P值。",
            table_notes:
              "表中第一列为样本名，之后各列分别对应每个样本在相同测序深度下的alpha多样性指数计算结果。"
          }
        }
      ],
      isImage: true,
      html_file: "",
      qzv_url: ""
    };
  }

  componentDidMount() {
    this.setState({
      project_id: store.getState().paramData.param_data.project_id
    });
    let param = {
      project_id: store.getState().paramData.param_data.project_id
    };
    this.dataFromRequest(param);
  }

  dataFromRequest = param => {
    handleFetchPostJson(processApi.arareApi, param).then(res => {
      if (res.data && res.data.code === 2000) {
        this.setState({
          html_file: res.data.html_file,
          qzv_url: res.data.qzv_url
        });
      } else {
        message.error(res.data.message);
      }
    });
  };

  downloadMoreFile = () => {
    window.location.href = this.state.qzv_url;
  };

  selectChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  submitClick = () => {};

  render() {
    const {
      collapseData,
      indexType,
      displayCategory,
      isImage,
      html_file
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent firstTitle="Alpha多样性分析" secondTitle="稀疏曲线" />
        <div className="analysis-process-content">
          <div className="iframe-container">
            <iframe
              src={html_file}
              width="100%"
              height="100%"
              frameBorder="0"
            ></iframe>
            <a onClick={this.downloadMoreFile}>点击下载更多抽平表</a>
          </div>
          {/* <div className="left-process-content">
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
                        <img src={require("../chartImages/u2567.png")} alt="" />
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
                  <a>点击下载qzv文件</a>
                  <p style={{ marginTop: "10px" }}>
                    将该文件拖入
                    <a
                      target="_blank"
                      rel="noopener noreferrer"
                      href="https://view.qiime2.org/"
                    >
                      https://view.qiime2.org/
                    </a>
                    ，可实现可视化
                  </p>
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
                <div className="right-process-overview"> */}
          {/* <div className="form-container">
                    <div className="element-detail">
                      <span className="form-content-label">指数类型</span>
                      <Select
                        defaultValue={indexType}
                        onChange={value =>
                          this.selectChange("indexType", value)
                        }
                      >
                        <Option value="Chao1">Chao1</Option>
                        <Option value="Shannon">Shannon</Option>
                        <Option value="Simpson">Simpson</Option>
                        <Option value="pielou_e">pielou_e</Option>
                        <Option value="Observed_species">
                          Observed_species
                        </Option>
                        <Option value="Faith_pd">Faith_pd</Option>
                        <Option value="Goods_coverage">Goods_coverage</Option>
                      </Select>
                    </div>
                    <div className="element-detail">
                      <span className="form-content-label">显示类别</span>
                      <Select
                        defaultValue={displayCategory}
                        onChange={value => {
                          this.selectChange("displayCategory", value);
                        }}
                      >
                        <Option value="GroupA">GroupA</Option>
                        <Option value="GroupB">GroupB</Option>
                        <Option value="GroupC">GroupC</Option>
                        <Option value="GroupD">GroupD</Option>
                        <Option value="S1">S1</Option>
                        <Option value="S2">S2</Option>
                        <Option value="S3">S3</Option>
                        <Option value="S4">S4</Option>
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
                  </div> */}
          {/* </div>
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
          </div> */}
        </div>
      </div>
    );
  }
}
export default SparseCurve;
