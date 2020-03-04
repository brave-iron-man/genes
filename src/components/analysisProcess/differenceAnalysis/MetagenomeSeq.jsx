import React, { Component } from "react";
import { Tabs, Icon, Collapse, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce
} from "../../../utils/tableMethods";
import { SelectAnalysisComponent } from "../../common/analysisCommon/FormComponent";
import store from "../../../redux/config/Store";
import Zmage from "react-zmage";
import { MetagenomeSeq_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class MetagenomeSeq extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      dataType: "",
      downloadOptions: [],
      dataTypeOptions: [],
      upType: "",
      upTypeOptionds: [],
      searchValue: "",
      plainOptions: [],
      columns: [],
      columns_backend: [],
      originalData: [],
      dataSource: [],
      isImage: true,
      png_url: "",
      pdf_url: "",
      img_data: "",
      reSet: false,
      loading: false,
      treat: "",
      treat_list: []
    };
  }

  componentDidMount() {
    const param_data = store.getState().paramData.param_data;
    const project_id = param_data ? param_data.project_id : "";
    const treat_list = param_data ? param_data.treat_list : [];
    this.state.project_id = project_id;
    this.setState({
      treat_list: treat_list,
      treat: treat_list[0] ? treat_list[0] : ""
    });

    let param = {
      project_id: project_id
    };
    this.getVsListData(param);
  }

  getVsListData = param => {
    let dataTypeOptions = [],
      upTypeOptionds = [
        { name: "", value: "" },
        { name: "", value: "" }
      ];
    handleFetchPostJson(processApi.vslistApi, param).then(res => {
      if (res.data && res.data.code === 2000) {
        res.data.vs_list.map(item => {
          let obj = {};
          obj["name"] = item;
          obj["value"] = item;
          dataTypeOptions.push(obj);
        });

        upTypeOptionds[0]["name"] = res.data.vs_list[0].split("_")[0];
        upTypeOptionds[0]["value"] = res.data.vs_list[0].split("_")[0];
        upTypeOptionds[1]["name"] = res.data.vs_list[0].split("_")[2];
        upTypeOptionds[1]["value"] = res.data.vs_list[0].split("_")[2];

        this.setState({
          dataTypeOptions: dataTypeOptions,
          dataType: res.data.vs_list[0],
          upTypeOptionds: upTypeOptionds,
          upType: upTypeOptionds[0]["value"]
        });

        let param_data = {
          project_id: store.getState().paramData.param_data.project_id,
          compare_type: res.data.vs_list[0],
          sample: upTypeOptionds[0]["value"],
          treat: this.state.treat
        };

        this.dataFromRequest(param_data);
      } else {
        message.error(res.data.message);
      }
    });
  };

  dataFromRequest = param => {
    this.setState({
      loading: true
    });
    handleFetchPostJson(processApi.metaSeqApi, param).then(res => {
      if (res.data && res.data.code === 2000) {
        let table_data = res.data.table.table_data || [];
        let originalResponse = dataReorganization(table_data);
        this.setState(
          {
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            downloadOptions: res.data.table.down_table,
            png_url: res.data.png_url,
            pdf_url: res.data.pdf_url,
            img_data: res.data.img_data,
            reSet: true,
            loading: false
          },
          () => {
            this.setState({
              dataSource: originalResponse.data,
              reSet: false
            });
          }
        );
      } else {
        message.error(res.data.message);
        this.setState({
          loading: false
        });
      }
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

  selectChange = (name, value) => {
    if (name === "dataType") {
      let upTypeOptionds = [
        { name: "", value: "" },
        { name: "", value: "" }
      ];
      upTypeOptionds[0]["name"] = value.split("_")[0];
      upTypeOptionds[0]["value"] = value.split("_")[0];
      upTypeOptionds[1]["name"] = value.split("_")[2];
      upTypeOptionds[1]["value"] = value.split("_")[2];
      this.setState({
        [name]: value,
        upType: upTypeOptionds[0].value,
        upTypeOptionds: upTypeOptionds
      });
    }
    if (name === "treat") {
      let dataTypeOptions = [],
        upTypeOptionds = [
          { name: "", value: "" },
          { name: "", value: "" }
        ];
      handleFetchPostJson(processApi.vslistApi, {
        project_id: this.state.project_id,
        treat: value
      }).then(res => {
        if (res.data && res.data.code === 2000) {
          res.data.vs_list.map(item => {
            let obj = {};
            obj["name"] = item;
            obj["value"] = item;
            dataTypeOptions.push(obj);
          });

          upTypeOptionds[0]["name"] = res.data.vs_list[0].split("_")[0];
          upTypeOptionds[0]["value"] = res.data.vs_list[0].split("_")[0];
          upTypeOptionds[1]["name"] = res.data.vs_list[0].split("_")[2];
          upTypeOptionds[1]["value"] = res.data.vs_list[0].split("_")[2];

          this.setState({
            dataTypeOptions: dataTypeOptions,
            dataType: res.data.vs_list[0],
            upTypeOptionds: upTypeOptionds,
            upType: upTypeOptionds[0]["value"]
          });
        }
      });
    }
    this.setState({
      [name]: value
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

  submitClick = () => {
    let param_data = {
      project_id: this.state.project_id,
      compare_type: this.state.dataType,
      sample: this.state.upType,
      treat: this.state.treat
    };
    this.dataFromRequest(param_data);
  };

  render() {
    const {
      dataTypeOptions,
      upTypeOptionds,
      dataType,
      upType,
      columns,
      dataSource,
      plainOptions,
      isImage,
      downloadOptions,
      png_url,
      pdf_url,
      img_data,
      reSet,
      loading,
      treat,
      treat_list
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="物种差异与标志物种分析"
          secondTitle="MetagenomeSeq分析"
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
                      <div className="no-image-container">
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
                    表(Tables)
                  </span>
                }
                key="secondTab"
              >
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    title="样本组两两比较的metagenomeSeq检验结果"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    downloadOptions={downloadOptions}
                    reSet={reSet}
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
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={MetagenomeSeq_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <SelectAnalysisComponent
                      value={treat}
                      selectOptionsArr={treat_list}
                      labelName="分组方式"
                      selectChange={value => this.selectChange("treat", value)}
                      isValue={true}
                    />

                    <SelectAnalysisComponent
                      value={dataType}
                      selectOptionsArr={dataTypeOptions}
                      labelName="比较类型"
                      selectChange={value =>
                        this.selectChange("dataType", value)
                      }
                      isValue={true}
                    />

                    <SelectAnalysisComponent
                      value={upType}
                      selectOptionsArr={upTypeOptionds}
                      labelName="上调样本"
                      selectChange={value => this.selectChange("upType", value)}
                      isValue={true}
                    />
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
export default MetagenomeSeq;
