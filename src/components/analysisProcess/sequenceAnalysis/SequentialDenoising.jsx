import React, { Component } from "react";
import { Tabs, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import { IconFont } from "../../common/IconFontComponent";
import store from "@/redux/store";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce
} from "../../../utils/tableMethods";
import { sequentialDenoising_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";
const { TabPane } = Tabs;

class SequentialDenoising extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      downloadUrl: "",
      searchValue: "",
      plainOptions: [],
      columns: [],
      columns_backend: [],
      originalData: [],
      dataSource: [],
      reSet: false,
      loading: false
    };
  }

  componentDidMount() {
    const param_data = store.getState().paramData.param_data;
    const project_id = param_data ? param_data.project_id : "";
    this.state.project_id = project_id;
    const param = { project_id: project_id };
    this.dataFromRequest(param);
  }

  dataFromRequest = param => {
    this.setState({
      loading: true
    });
    handleFetchPostJson(processApi.denoise, param)
      .then(res => {
        if (res.data && res.data.code === 2000) {
          let table_data = res.data.table.table_data || [];
          let originalResponse = dataReorganization(table_data);
          this.setState(
            {
              downloadUrl: res.data.rep_url,
              columns: originalResponse.columns,
              originalData: originalResponse.data,
              columns_backend: originalResponse.columns,
              plainOptions: originalResponse.plainOptions,
              dataSource: originalResponse.data,
              loading: false,
              reSet: true
            },
            () => {
              this.setState({
                reSet: false
              });
            }
          );
        } else {
          this.setState({
            downloadUrl: ""
          });
          message.error(res.data.message);
        }
      })
      .catch(err => {
        this.setState({
          downloadUrl: ""
        });
      });
  };

  searchChangeDebounce = debounce(value => {
    this.searchChange(value);
  });

  searchChange = value => {
    let arr = [];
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

  downloadFn = () => {
    if (!this.state.downloadUrl) {
      message.error("该文件不存在！");
    } else {
      location.href = this.state.downloadUrl;
    }
  };

  render() {
    const { columns, plainOptions, dataSource, loading, reSet } = this.state;
    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="序列处理分析"
          secondTitle="序列去噪或聚类"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <Tabs defaultActiveKey="firstTab" className="lp-content-center">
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
                    title="每样本测序量统计表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    columns={columns}
                    dataSource={dataSource}
                    reSet={reSet}
                    fileName="每样本测序量统计表"
                  />
                  <TableComponent
                    columns={columns}
                    dataSource={dataSource}
                    loading={loading}
                  />
                  <div
                    style={{
                      position: "relative",
                      zIndex: 999,
                      marginTop: -135
                    }}
                  >
                    <a onClick={this.downloadFn}>点击下载</a>
                    去除嵌合体后的特征序列或代表序列文件，解压文件后可通过Notepad++等编辑器打开。
                  </div>
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <Tabs defaultActiveKey="1">
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={sequentialDenoising_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div style={{ textAlign: "center", color: "#ccc" }}>
                    暂无设置
                  </div>
                </div>
              </TabPane>
              <TabPane tab="图表调整" key="3"></TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}

export default SequentialDenoising;
