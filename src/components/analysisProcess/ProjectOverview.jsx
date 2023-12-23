import React, { Component } from "react";
import HeaderComponent from "../common/analysisCommon/HeaderComponent";
import { Tabs, Table, message } from "antd";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { storageParam } from "@redux/actions";
import TableComponent from "../common/analysisCommon/TableComponent";
import TableTitleComponent from "../common/analysisCommon/TableTitleComponent";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  formatDate,
  debounce
} from "../../utils/tableMethods";
import { getUrlParam } from "@/utils/commonMethod";
import { columnsDataIndex } from "../../utils/utils";
import store from "@/redux/store";
import { handleFetchGet } from "../../request/request";
const { TabPane } = Tabs;

class ProjectOverview extends Component {
  constructor(props) {
    super(props);
    this.state = {
      dataSource: [],
      projectColumns: [
        {
          title: "name",
          dataIndex: "name"
        },
        {
          title: "detail",
          dataIndex: "detail",
          render: (text, record) => {
            if (record.other) {
              if (record.detail.methods) {
                return (
                  <div className="render-tip" style={{ width: "100px" }}>
                    <div>{record.detail.methods}</div>
                  </div>
                );
              } else {
                return <span></span>;
              }
            } else {
              return <span>{text}</span>;
            }
          }
        }
      ],

      first_data: [
        {
          name: "项目编号",
          detail: ""
        },
        {
          name: "合同号",
          detail: ""
        },
        {
          name: "开题单号",
          detail: ""
        },
        {
          name: "项目名称",
          detail: ""
        },
        {
          name: "项目类别",
          detail: ""
        },
        {
          name: "项目类型",
          detail: ""
        },
        {
          name: "完成日期",
          detail: ""
        }
      ],

      third_data: [],
      thirdColumns: [],
      plainOptions: [],
      projectColumns2: [],
      columns_backend: [],
      dataSource: [],
      originalData: [],
      searchOriginalData: [],
      searchValue: "",
      project_id: ""
    };
  }

  componentDidMount() {
    let param,
      project_id = getUrlParam("project_id");
    if (project_id) {
      this.state.param_data = { project_id: project_id };
      param = { project_id: project_id };
      this.props.storageParamAction({
        param_data: this.state.param_data,
        param_record: []
      });
    } else {
      const param_data = this.props.param_data;
      if (param_data) {
        delete param_data.treat_list;
      }
      this.state.param_data = param_data;
      param = param_data;
    }
    this.dataFromRequest(param);
  }

  dataFromRequest = param => {
    if (!store.getState().paramData.param_data) return;
    handleFetchGet(`/manager/projectinfo/${param.project_id}`).then(res => {
      if (res.data && res.data.code === 2000) {
        let first_data = this.state.first_data,
          { para_info, base_info, sample_info } = res.data.payload,
          {
            project_id,
            contract_id,
            iproject_id,
            project_name,
            project_class,
            project_type,
            project_endtime
          } = base_info;
        first_data[0].detail = project_id;
        first_data[1].detail = contract_id;
        first_data[2].detail = iproject_id;
        first_data[3].detail = project_name;
        first_data[4].detail = project_class;
        first_data[5].detail = project_type;
        first_data[6].detail =
          project_endtime != null
            ? formatDate(new Date(project_endtime))
            : "--";

        let thirdTable = columnsDataIndex(para_info);
        let originalResponse = dataReorganization(sample_info.content);
        let param_data = Object.assign({}, this.state.param_data);
        this.props.storageParamAction({
          param_data,
          param_record: []
        });

        this.setState(
          {
            projectColumns2: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            first_data: first_data,
            thirdColumns: thirdTable.columns,
            third_data: thirdTable.dataSource,
            return_url: sample_info.downlink,
            project_id: param.project_id
          },
          () => {
            this.setState({
              dataSource: originalResponse.data
            });
          }
        );
      } else {
        message.error(
          res.data.code === 2000 ? "暂无项目相关信息！" : res.data.message
        );
      }
    });
  };

  searchChangeDebounce = debounce(value => {
    this.searchChange(value);
  });

  searchChange = value => {
    let arr = [];
    searchMethod(
      this.state.originalData,
      this.state.projectColumns2,
      value,
      arr
    );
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
        projectColumns2: new_columns
      },
      () => {
        this.searchChange(this.state.searchValue);
      }
    );
  };

  render() {
    const {
      first_data,
      dataSource,
      third_data,
      thirdColumns,
      projectColumns,
      projectColumns2,
      plainOptions,
      return_url,
      project_id
    } = this.state;
    return (
      project_id !== "" && (
        <div className="analysis-container">
          <HeaderComponent firstTitle="项目概况" project_id={project_id} />
          <div className="analysis-content tabs-modify">
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane tab="项目信息" key="1">
                <div className="project-overview other-table-container">
                  <Table
                    columns={projectColumns}
                    dataSource={first_data}
                    bordered
                    pagination={false}
                    showHeader={false}
                    rowKey={(record, index) => `tableKey${index}`}
                  />
                </div>
              </TabPane>
              <TabPane tab="样本信息" key="2">
                <div
                  className="project-overview other-table-container"
                  style={{ paddingBottom: "140px" }}
                >
                  <div>
                    <TableTitleComponent
                      title="样本信息表"
                      plainOptions={plainOptions}
                      checkBoxChange={this.checkBoxChange}
                      searchChange={this.searchChangeDebounce}
                      downloadOptions={[
                        { down_format: "tsv", down_url: return_url }
                      ]}
                    />
                  </div>
                  <TableComponent
                    columns={projectColumns2}
                    dataSource={dataSource}
                    pageSizeOptions={true}
                  />
                </div>
              </TabPane>
              <TabPane tab="分析参数" key="3">
                <div className="project-overview other-table-container">
                  <Table
                    columns={thirdColumns}
                    dataSource={third_data}
                    bordered
                    pagination={false}
                    showHeader={false}
                    rowKey={(record, index) => `tableKey${index}`}
                  />
                </div>
              </TabPane>
            </Tabs>
          </div>
        </div>
      )
    );
  }
}

const mapStateToProps = state => {
  return {
    param_data: state.paramData.param_data,
    param_record: state.paramData.param_record
  };
};

const mapDispatchToProps = dispatch => {
  return {
    storageParamAction: bindActionCreators(storageParam, dispatch)
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(ProjectOverview);
