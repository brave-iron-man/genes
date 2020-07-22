import React, { Component } from "react";
import { Tabs, Icon, Collapse, Select, Tooltip } from "antd";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { common_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
import { SelectAnalysisComponent } from "../../common/analysisCommon/FormComponent";
import {
  checkBoxChangeMethod,
  searchMethod,
  debounce,
  renderOptionMethod
} from "../../../utils/tableMethods";
import store from "../../../redux/config/Store";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import NewComparisonScheme from "./NewComparisonScheme";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const long_chapter = "5_diffExp/5.1_diffExp";
const chapter = "diffExp";

class DiffExp extends Component {
  constructor(props) {
    super(props);
    this.state = {
      visible: false,
      //"TR202007171757YT8N",
      project_id:
        store.getState().transcriptome.transcriptome_data &&
        store.getState().transcriptome.transcriptome_data.project_id,
      activeKey: "1",
      method: "DESeq",
      method_option: ["DESeq", "DESeq2", "edgeR"],
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      loading: false,

      recordValue: "origin",
      newPlan: true,
      resultArr: [],
      record: "",

      treat: "",

      method_type: "first",
      path_list: [
        {
          name: "方案一",
          data: ["A_vs_C", "A_vs_C", "A_vs_C"],
          value: "first"
        },
        {
          name: "方案二",
          data: ["B_vs_C", "B_vs_C", "B_vs_C"],
          value: "second"
        },
        {
          name: "方案三",
          data: ["A_vs_B", "A_vs_B", "A_vs_B"],
          value: "third"
        }
      ],
      method_detail: ["A_vs_C", "A_vs_C", "A_vs_C"]
    };
  }

  componentDidMount() {}

  onSelectChange = value => {
    const { path_list, method_detail } = this.state;
    path_list.forEach(item => {
      if (item.value === value) {
        method_detail.length = 0;
        method_detail.push(...item.data);
      }
    });
    this.setState({
      method_type: value,
      method_detail: method_detail
    });
  };

  searchChangeDebounce = debounce(value => {
    this.searchChange(value);
  });

  searchChange = value => {
    const arr = [];
    searchMethod(this.state.originalData, this.state.columns, value, arr);
    this.setState({
      searchValue: value,
      dataSource: arr
    });
  };

  checkBoxChange = value => {
    const new_columns = [];
    const columns_backend = this.state.columns_backend;
    checkBoxChangeMethod(value, columns_backend, new_columns);
    this.setState(
      {
        columns: new_columns
      },
      () => {
        this.searchChange(this.state.searchValue);
      }
    );
  };

  showNewGroup = () => {
    this.setState({
      visible: true
    });
  };

  cancelClick = () => {
    this.setState({
      visible: false
    });
  };

  selectChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
  };

  saveAnalysisSet = params => {
    if (!params) return;
    let { arr, ...other } = params;
    let obj = params.method
      ? {}
      : {
          method: "DESeq"
        };
    this.setState({
      ...obj,
      ...other,
      resultArr: arr
    });
  };

  submitClick = () => {};

  render() {
    const {
      method,
      method_option,
      plainOptions,
      dataSource,
      columns,
      loading,
      newPlan,
      recordValue,
      path_list,
      method_type,
      method_detail,
      visible,
      treat
    } = this.state;
    return (
      <div className="analysis-container">
        <NewComparisonScheme
          {...{
            visible: visible,
            cancelClick: this.cancelClick,
            treat: treat
          }}
        />
        <TranscriptomeHeaderComponent
          firstTitle="表达量分析"
          secondTitle="差异表达分析"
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
                    图(Figures)
                  </span>
                }
                key="firstTab"
              >
                <div className="project-overview"></div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-g_form"
                      style={{ marginRight: "5px" }}
                    />
                    表(Tables)
                  </span>
                }
                key="secondTab"
              >
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    title="统计表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    dataSource={dataSource}
                    columns={columns}
                    reSet={this.state.reSet}
                    fileName="统计表"
                  />
                  <TableComponent
                    columns={columns}
                    dataSource={dataSource}
                    loading={loading}
                  />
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
                  <CollapseComponent collapseData={common_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <AnalysisSetComponent
                      {...{
                        app_type: "trans",
                        newPlan: newPlan,
                        chapter: chapter,
                        createPlan: this.createPlan,
                        long_chapter: long_chapter,
                        project_id: this.state.project_id,
                        recordValue: recordValue,
                        saveAnalysisSet: this.saveAnalysisSet
                      }}
                    />
                    <SelectAnalysisComponent
                      value={method}
                      selectOptionsArr={method_option}
                      labelName="分析方法"
                      selectChange={value => this.selectChange("method", value)}
                      isValue={true}
                    />

                    <div className="element-detail">
                      <span className="form-content-label input-label">
                        比较方案
                      </span>
                      <Select
                        showSearch
                        placeholder="请选择比较方案"
                        onChange={this.onSelectChange}
                        value={method_type}
                      >
                        {renderOptionMethod(path_list)}
                      </Select>
                      <Tooltip title="新建比较方案">
                        <span
                          className="diff-exp-container"
                          onClick={this.showNewGroup}
                        >
                          <IconFont icon="icon-add_group" />
                        </span>
                      </Tooltip>

                      <div className="diff-exp-detail">
                        {method_detail.map((item, index) => {
                          return <p key={index}>{item}</p>;
                        })}
                      </div>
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
                </div>
              </TabPane>
              <TabPane tab="图表调整" key="3">
                <div className="right-process-overview chart-adjustment-conatiner">
                  <Collapse
                    bordered={false}
                    defaultActiveKey={[]}
                    expandIcon={({ isActive }) => (
                      <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                    )}
                    onChange={this.collapseChange}
                  >
                    <Panel
                      disabled
                      header="全局设置"
                      key="chartSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container"></div>
                      </div>
                    </Panel>
                    <Panel
                      disabled
                      header="主标题设置"
                      key="themeSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail"></div>
                    </Panel>
                    <Panel
                      disabled
                      header="X轴设置"
                      key="xAxisSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail"></div>
                    </Panel>
                    <Panel
                      disabled
                      header="Y轴设置"
                      key="yAxisSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail"></div>
                    </Panel>
                    <Panel
                      disabled
                      header="图例设置"
                      key="legendSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail"></div>
                    </Panel>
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
export default DiffExp;
