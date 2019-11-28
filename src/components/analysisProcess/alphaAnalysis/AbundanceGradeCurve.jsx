import React, { Component } from "react";
import { Tabs, Icon, Collapse, Select, Checkbox } from "antd";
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

class AbundanceGradeCurve extends Component {
  constructor(props) {
    super(props);
    this.state = {
      indexType: "Chao1",
      indeterminate1: false,
      indeterminate2: false,
      checkAll1: false,
      chexkAll2: false,
      checkedList1: [],
      checkedList2: [],
      options1: ["S1", "S2", "S3", "S4", "S5", "S6", "S7"],
      options2: ["G1", "G2", "G3", "G4", "G5", "G6", "G7"],
      collapseData: [
        {
          title: "功能简介",
          content:
            "与稀疏曲线不同，丰度等级曲线(Rank abundance curve)将每个样本中的ASV/OTU按其丰度大小沿横坐标依次排列，并以各自的丰度值为纵坐标，用折线或曲线将各ASV/OTU互相连接，从而反映各样本中ASV/OTU丰度的分布规律。对于微生物群落样本，该曲线可以直观地反映群落中高丰度和稀有ASV/OTU的数量。"
        },
        {
          title: "图表注解",
          content: {
            graphic_annotation:
              "横坐标为按丰度大小排列的ASV/OTU的序号；纵坐标为每个ASV/OTU在该样本(组)中的丰度(均值)的log2对数值；每条折线代表一个样本(组)，折线在横轴上的长度反映了该样本(组)在该丰度中的ASV/OTU数。折线的平缓程度，反映了群落组成的均匀度，折线越平缓，则群落中各ASV/OTU间的丰度差异越小，群落组成的均匀度越高，折线越陡峭，则均匀度越低。",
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
    let param = {
      project_id: store.getState().paramData.param_data.project_id
    };
    this.dataFromRequest(param);
  }

  dataFromRequest = param => {
    handleFetchPostJson(processApi.rabundApi, param).then(res => {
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
      indexType: value
    });
  };

  onCheckAllChange = (e, index) => {
    this.setState({
      ["checkedList" + index]: e.target.checked
        ? this.state["options" + index]
        : [],
      ["indeterminate" + index]: false,
      ["checkAll" + index]: e.target.checked
    });
  };

  onChange = (checkedList, index) => {
    this.setState({
      ["checkedList" + index]: checkedList,
      ["indeterminate" + index]:
        !!checkedList.length &&
        checkedList.length < this.state["options" + index].length,
      ["checkAll" + index]:
        checkedList.length === this.state["options" + index].length
    });
  };

  submitClick = () => {};

  render() {
    const {
      collapseData,
      indexType,
      options1,
      options2,
      checkedList1,
      indeterminate1,
      checkAll1,
      checkedList2,
      indeterminate2,
      checkAll2,
      isImage,
      png_url,
      pdf_url,
      img_data,
      reSet
    } = this.state;
    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="Alpha多样性分析"
          secondTitle="丰度等级曲线"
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
                      <div className="image" style={{ width: "99%" }}>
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
                  {/* <div className="form-container">
                    <div className="element-detail">
                      <span className="form-content-label">指数类型</span>
                      <Select
                        defaultValue={indexType}
                        onChange={this.selectChange}
                      >
                        <Option value="Chao1">Chao1</Option>
                        <Option value="Sobs">Sobs</Option>
                        <Option value="Shannon">Shannon</Option>
                        <Option value="Simpson">Simpson</Option>
                      </Select>
                    </div>
                    <div className="element-detail">
                      <span className="form-content-label">样品间分析</span>
                      <div
                        style={{
                          display: "flex",
                          paddingLeft: "110px",
                          position: "relative",
                          top: "-20px"
                        }}
                      >
                        <Checkbox
                          indeterminate={indeterminate1}
                          onChange={e => this.onCheckAllChange(e, 1)}
                          checked={checkAll1}
                          className="checkbox-all-container1"
                        >
                          全选
                        </Checkbox>
                        <Checkbox.Group
                          options={options1}
                          value={checkedList1}
                          onChange={value => this.onChange(value, 1)}
                        />
                      </div>
                    </div>
                    <div className="element-detail">
                      <span className="form-content-label">组间分析</span>
                      <div
                        style={{
                          display: "flex",
                          paddingLeft: "110px",
                          position: "relative",
                          top: "-20px"
                        }}
                      >
                        <Checkbox
                          indeterminate={indeterminate2}
                          onChange={e => this.onCheckAllChange(e, 2)}
                          checked={checkAll2}
                          className="checkbox-all-container1"
                        >
                          全选
                        </Checkbox>
                        <Checkbox.Group
                          options={options2}
                          value={checkedList2}
                          onChange={value => this.onChange(value, 2)}
                        />
                      </div>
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
export default AbundanceGradeCurve;
