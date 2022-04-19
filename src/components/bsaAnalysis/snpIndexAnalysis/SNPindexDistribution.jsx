import React, { Component } from "react";
import { Tabs, Icon, Collapse, message } from "antd";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { rawSummary_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import SNPHeaderComponent from "../../common/analysisCommon/SNPHeaderComponent";
import BsaRecordComponent from "../../common/bsaComponent/BsaRecordComponent";
import {
  SelectBsaComponent,
  InputBsaComponent,
  ButtonBsa
} from "../../common/bsaComponent/BsaAnalysisComponent";
import {
  checkBoxChangeMethod,
  searchMethod,
  debounce,
  dataReorganization
} from "../../../utils/tableMethods";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import api from "../../../fetch/bsaAnalysisApi";
import store from "../../../redux/config/Store";
import SortContainerChecked from "../../common/analysisCommon/SortContainerChecked";
import arrayMove from "array-move";
import Zmage from "react-zmage";
import { handleFetchPostJson, handleFetchGet } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class SNPindexDistribution extends Component {
  constructor(props) {
    super(props);
    this.state = {
      rnumber: "origin",
      activeKey: "1",
      project_id:
        store.getState().bsaAnalysis.bsaAnalysis_data &&
        store.getState().bsaAnalysis.bsaAnalysis_data.project_id,
      in_operation: false,
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      loading: false,
      reSet: false,
      xls_url: "",
      set_param: {
        p1tag: "A01",
        p2tag: "A02",
        f1tag: "A03",
        f2tag: "A04",
        depth1: 5,
        depth2: 5,
        window: 100000,
        step: 100000
      },
      checkedList: [
        { name: "Chr1", checked: false },
        { name: "Chr2", checked: false },
        { name: "Chr3", checked: false },
        { name: "Chr4", checked: false }
      ],
      index: []
    };
  }

  componentDidMount() {
    this.getData(this.state.rnumber);
  }

  recordSelect = value => {
    this.getData(value);
  };

  getData = rnumber => {
    this.setState({
      loading: true
    });
    handleFetchGet(
      `${api.snpIndexCalc}${this.state.project_id}${
        rnumber == "origin" ? "" : "/" + rnumber
      }`
    ).then(res => {
      if (res.data.code === 2000) {
        const expre_file = res.data.expre_file;
        const table_data = expre_file.show_data || [];
        const originalResponse = dataReorganization(table_data);
        this.setState(
          {
            xls_url: expre_file.down_link || "",
            loading: false,
            reSet: true,
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            dataSource: originalResponse.data
          },
          () => {
            this.setState({
              reSet: false
            });
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  };

  elementChange = (value, element_name) => {};

  onSortEnd = ({ oldIndex, newIndex }) => {
    const { checkedList } = this.state;
    this.setState({
      checkedList: arrayMove(checkedList, oldIndex, newIndex)
    });
  };

  checkElementChange = (e, name) => {
    const { checkedList } = this.state;
    const checked = e.target.checked;
    checkedList.forEach(item => {
      if (item.name == name) {
        item.checked = checked;
      }
    });
    this.setState({
      checkedList: checkedList
    });
  };

  submitClick = () => {
    console.log(this.state.checkedList);
    // const { project_id, set_param } = this.state;
    // this.setState({
    //   in_operation: true
    // });
    // handleFetchPostJson(`${api.snpIndexCalc}${project_id}`, set_param).then(
    //   res => {
    //     if (res.data.code === 2000) {
    //       this.setState(
    //         {
    //           rnumber: res.data.rnumber,
    //           in_operation: false
    //         },
    //         () => {
    //           this.getData(res.data.rnumber);
    //         }
    //       );
    //       console.log(res.data);
    //     } else {
    //       message.error(res.data.message);
    //     }
    //   }
    // );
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

  render() {
    const {
      activeKey,
      project_id,
      in_operation,
      plainOptions,
      dataSource,
      columns,
      loading,
      reSet,
      xls_url,
      set_param,
      rnumber
    } = this.state;
    return (
      <div className="analysis-container">
        <SNPHeaderComponent
          firstTitle="SNPindex分析"
          secondTitle="SNPindex分布"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <Tabs defaultActiveKey="firstTab">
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
                <BsaRecordComponent
                  {...{
                    isReload: false,
                    rnumber: rnumber,
                    project_id: project_id,
                    recordSelect: this.recordSelect
                  }}
                />
                <div className="project-overview image-chart-container">
                  {/* <Zmage
                    src={img_data + `?key=${new Date().getTime()}`}
                    style={{ width: "90%" }}
                  /> */}
                </div>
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
                    title="SNPindex分布"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    dataSource={dataSource}
                    columns={columns}
                    reSet={reSet}
                    fileName="SNPindex分布"
                    downloadOptions={[
                      {
                        down_format: "xls",
                        down_url: xls_url
                      }
                    ]}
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
              activeKey={activeKey}
              onChange={key => {
                this.setState({
                  activeKey: key
                });
              }}
            >
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent
                    collapseData={rawSummary_data}
                    isTrans={true}
                  />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="bsa-set-container">
                    <SelectBsaComponent
                      {...{
                        title: "SNPindex计算结果",
                        selectArr: ["default-snpindexCalc-20220419"],
                        value: "default-snpindexCalc-20220419",
                        element_name: "p1tag",
                        otherSelectWidth: true,
                        elementChange: this.elementChange
                      }}
                    />
                    <InputBsaComponent
                      {...{
                        title: "野生亲本",
                        value: set_param.p1tag,
                        disabled: true
                      }}
                    />
                    <InputBsaComponent
                      {...{
                        title: "突变亲本",
                        value: set_param.p2tag,
                        disabled: true
                      }}
                    />
                    <InputBsaComponent
                      {...{
                        title: "野生子代混池",
                        value: set_param.f1tag,
                        disabled: true
                      }}
                    />
                    <InputBsaComponent
                      {...{
                        title: "突变子代混池",
                        value: set_param.f2tag,
                        disabled: true
                      }}
                    />
                    <InputBsaComponent
                      {...{
                        title: "亲本深度",
                        value: set_param.depth1,
                        disabled: true
                      }}
                    />
                    <InputBsaComponent
                      {...{
                        title: "子代深度",
                        value: set_param.depth2,
                        disabled: true
                      }}
                    />
                    <div className="bsa-sort-container">
                      <div className="left-name">展示的染色体</div>
                      <div className="right-sort">
                        <SortContainerChecked
                          arr={this.state.checkedList}
                          axis="y"
                          onSortEnd={this.onSortEnd}
                          checkElementChange={this.checkElementChange}
                        />
                      </div>
                    </div>
                    <InputBsaComponent
                      {...{
                        type: "number",
                        title: "窗口",
                        value: set_param.window,
                        placeholder: ">=100000 && 整数",
                        element_name: "window",
                        elementChange: this.elementChange
                      }}
                    />
                    <InputBsaComponent
                      {...{
                        type: "number",
                        title: "步长",
                        value: set_param.step,
                        placeholder: ">=100000 && 整数",
                        element_name: "step",
                        elementChange: this.elementChange
                      }}
                    />
                  </div>
                </div>
                <ButtonBsa
                  {...{
                    in_operation: in_operation,
                    submitClick: this.submitClick
                  }}
                />
              </TabPane>
              <TabPane tab="图表调整" key="3">
                <div className="right-process-overview chart-adjustment-conatiner">
                  <Collapse
                    bordered={false}
                    defaultActiveKey={[]}
                    expandIcon={({ isActive }) => (
                      <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                    )}
                  >
                    <Panel
                      header="全局设置"
                      key="chartSet"
                      style={customPanelStyle}
                      disabled
                    ></Panel>
                    <Panel
                      header="主标题设置"
                      key="themeSet"
                      style={customPanelStyle}
                      disabled
                    ></Panel>
                    <Panel
                      header="X轴设置"
                      key="xAxisSet"
                      style={customPanelStyle}
                      disabled
                    ></Panel>
                    <Panel
                      header="Y轴设置"
                      key="yAxisSet"
                      style={customPanelStyle}
                      disabled
                    ></Panel>
                    <Panel
                      header="图例设置"
                      key="legendSet"
                      style={customPanelStyle}
                      disabled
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
export default SNPindexDistribution;
