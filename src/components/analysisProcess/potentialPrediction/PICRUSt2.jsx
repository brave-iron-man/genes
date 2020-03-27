import React, { Component } from "react";
import { Tabs, Icon, Collapse, message, Table } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  SelectAnalysisComponent,
  RadioAnalysisComponent
} from "../../common/analysisCommon/FormComponent";
import store from "../../../redux/config/Store";
import { PICRUSt2_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import "../../../style/tableComponent";

const { TabPane } = Tabs;
const { Panel } = Collapse;

const long_chapter = "7_function/7.1_picrust2";
const chapter = "picrust2";

const exportArr = [
  {
    value: "下载 png",
    type: "png"
  },
  {
    value: "下载 pdf",
    type: "pdf"
  },
  {
    value: "下载 svg",
    type: "svg"
  }
];

class PICRUSt2 extends Component {
  constructor(props) {
    super(props);
    this.state = {
      strat: true,
      database: "MetaCyc",

      project_id:
        store.getState().paramData.param_data &&
        store.getState().paramData.param_data.project_id,

      treat: "",
      recordValue: "origin",
      newPlan: true,
      activeKey: "1",
      resultArr: [],

      renameArr: [],
      renameVisible: false
      // dataSource: [],
      // loading: false,
      // columns: [
      //   {
      //     title: "表格名称",
      //     dataIndex: "intro"
      //   },
      //   {
      //     title: "下载链接",
      //     dataIndex: "name",
      //     render: (text, record) => {
      //       return (
      //         <div>
      //           <a onClick={() => this.uploadClick(record.down_url)}>{text}</a>
      //         </div>
      //       );
      //     }
      //   }
      // ]
    };
  }

  componentDidMount() {
    this.sequence({ project_id: this.state.project_id });
  }

  radioChange = (value, name) => {
    this.setState({
      [name]: value
    });
  };

  submitClick = () => {
    let smap = [];
    let { database, strat, treat, resultArr } = this.state;
    let arr = [...JSON.parse(JSON.stringify(resultArr))];
    let jmap = {
      database: database,
      strat: strat,
      treat: treat,
      arr: resultArr
    };
    arr = arr.filter(item => item.status === true);
    arr.forEach(item => {
      item.list.forEach(val => {
        if (val.status) {
          smap.push(val.value);
        }
      });
    });
    if (!smap.length) {
      message.warn("对应分组不能为空！");
      return;
    }
    handleFetchPostJson("imdiv/picrust2/", {
      project_id: this.state.project_id,
      treat: treat,
      chapter: chapter,
      smap: smap,
      jmap: jmap,
      database: database,
      strat: strat
    }).then(res => {
      if (res && res.data.code === 2000) {
        message.success("运行成功！");
        this.setState({
          recordValue: res.data.rnumber
        });
        this.sequence({
          project_id: this.state.project_id,
          record: res.data.rnumber
        });
      } else {
        message.error(res.data.message);
      }
    });
  };

  // 获取绘图数据
  sequence = params => {
    this.setState({
      loading: true
    });
    handleFetchPostJson("imdiv/pic2_record/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        console.log(res.data);
      } else {
        message.error(res.data.message);
      }
    });
  };

  // 保留分析设置参数
  saveAnalysisSet = params => {
    if (!params) return;
    let { arr, ...other } = params;
    let obj = params.database
      ? {}
      : {
          database: "MetaCyc",
          strat: true
        };
    this.setState({
      ...obj,
      ...other,
      resultArr: arr
    });
  };

  // 分析记录
  recordSelect = value => {
    let params = {
      project_id: this.state.project_id
    };
    if (value !== "origin") {
      params.record = value;
    }
    this.setState({
      activeKey: "2",
      recordValue: value
    });
    this.sequence(params);
  };

  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
  };

  render() {
    const { strat, database, newPlan, recordValue } = this.state;
    return (
      <div className="analysis-container">
        <HeaderComponent firstTitle="功能潜能预测" secondTitle="PICRUSt2分析" />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <Tabs defaultActiveKey="firstTab" onChange={this.callback}>
              {/* <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-image"
                      style={{ marginRight: "5px" }}
                    />
                    图(Figures)
                  </span>
                }
                key="firstTab"
              >
                <div className="project-overview">
                  <div className="image-container">
                    <div className="no-image-container">
                      <img
                        className="no-image"
                        src={require("../../../image/no_image.png")}
                      />
                      <div className="bottom-text">暂无图片</div>
                    </div>
                  </div>
                </div>
              </TabPane> */}
              <TabPane
                tab={
                  <span>
                    <IconFont icon="icon-form" style={{ marginRight: "5px" }} />
                    表(Tables)
                  </span>
                }
                key="secondTab"
              >
                <div style={{ marginBottom: "15px" }} className="picrust2">
                  <AnalysisRecordComponent
                    {...{
                      long_chapter: long_chapter,
                      chapter: chapter,
                      newPlan: newPlan,
                      recordValue: recordValue,
                      project_id: this.state.project_id,
                      recordSelect: this.recordSelect,
                      exportFile: this.exportFile,
                      exportArr: exportArr,
                      rename: false,
                      qzv: false
                    }}
                  />
                </div>
                <div className="project-overview left-process-overview">
                  <div className="table-paginaion-container1">
                    <div className="table-container1">
                      {/* <Table
                        bordered={true}
                        pagination={false}
                        columns={columns}
                        dataSource={dataSource}
                        rowKey={(record, index) => `tableKey${index}`}
                        loading={loading}
                      /> */}
                    </div>
                  </div>
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <Tabs
              activeKey={this.state.activeKey}
              onChange={key => {
                this.setState({
                  activeKey: key
                });
              }}
            >
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={PICRUSt2_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <AnalysisSetComponent
                      {...{
                        newPlan: newPlan,
                        chapter: chapter,
                        createPlan: this.createPlan,
                        long_chapter: long_chapter,
                        project_id: this.state.project_id,
                        recordValue: recordValue,
                        saveAnalysisSet: this.saveAnalysisSet
                      }}
                    />
                    <RadioAnalysisComponent
                      labelName="数据库选择"
                      radioValue={database}
                      radioList={[
                        { value: "MetaCyc", name: "MetaCyc" },
                        {
                          value: "KEGG",
                          name: "KEGG"
                        },
                        {
                          value: "COG",
                          name: "COG"
                        }
                      ]}
                      radioChange={value => this.radioChange(value, "database")}
                      isValue={true}
                    />

                    <RadioAnalysisComponent
                      labelName="分层分析"
                      radioValue={strat}
                      radioList={[
                        { value: true, name: "是" },
                        {
                          value: false,
                          name: "否"
                        }
                      ]}
                      radioChange={value => this.radioChange(value, "strat")}
                      isValue={true}
                    />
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
                      header="X轴设置"
                      key="3"
                      style={customPanelStyle}
                    ></Panel>
                    <Panel
                      header="Y轴设置"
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
export default PICRUSt2;
