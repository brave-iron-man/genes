import React, { Component } from "react";
import HeaderComponent from "../common/analysisCommon/HeaderComponent";
import { Tabs, Table, ConfigProvider } from "antd";
import locale from "antd/lib/locale-provider/zh_CN";
import TableTitleComponent from "../common/analysisCommon/TableTitleComponent";
import {
  checkBoxChangeMethod,
  pagingMethod,
  searchMethod,
  dataReorganization
} from "../../utils/tableMethods";
import { projectOverviewData } from "./data";

const { TabPane } = Tabs;

class ProjectOverview extends Component {
  constructor(props) {
    super(props);
    this.state = {
      dataSource: [],
      current: 1,
      pageSize: 10,
      total: 0,
      projectColumns: [
        {
          title: "Name",
          dataIndex: "name"
        },
        {
          title: "detail",
          dataIndex: "detail",
          render: (text, record) => {
            if (record.other) {
              return (
                <div className="render-tip">
                  <div>DATA2</div>
                  <div>最大预期错误碱基数：正向 2，反向 4</div>
                  <div>嵌合体子序列与父母序列比例阈值：8</div>
                  <div>去除singleton ：是</div>
                </div>
              );
            } else {
              return <span>{text}</span>;
            }
          }
        }
      ],

      data1: [
        {
          key: 0,
          name: "项目编号",
          detail: "PJXXXXXX"
        },
        {
          key: 1,
          name: "项目名称",
          detail: "hello world"
        },
        {
          key: 2,
          name: "项目类别",
          detail: "微生物群落多样性组成谱研究"
        },
        {
          key: 3,
          name: "项目描述",
          detail: "土壤微生物多样性分析"
        },
        {
          key: 4,
          name: "项目类型",
          detail: "标准生物信息分析"
        },
        {
          key: 5,
          name: "完成日期",
          detail: "2019-01-05"
        }
      ],
      data2: [
        {
          key: 1,
          sampleId: "L1S105",
          Treat1: "8571",
          Description: "Microbial analysis"
        },
        {
          key: 2,
          sampleId: "L1S105",
          Treat1: "8571",
          Description: "Microbial analysis"
        },
        {
          key: 3,
          sampleId: "L1S105",
          Treat1: "8571",
          Description: "Microbial analysis"
        },
        {
          key: 4,
          sampleId: "L1S105",
          Treat1: "8571",
          Description: "Microbial analysis"
        },
        {
          key: 5,
          sampleId: "L1S105",
          Treat1: "8571",
          Description: "Microbial analysis"
        }
      ],
      data3: [
        {
          key: 1,
          name: "测序引物",
          detail: "F:ATCGGACCCC R:ATTTC"
        },
        {
          key: 2,
          name: "测序区域",
          detail: "16S_V3V4_bacteria"
        },
        {
          key: 3,
          name: "数据库",
          detail: "nt_bacteria"
        },
        {
          key: 4,
          name: "主要方法",
          detail: "",
          other: true
        },
        {
          key: 5,
          name: "流程版本",
          detail: "V1"
        }
      ],
      plainOptions: [],
      projectColumns2: [],
      columns_backend: [],
      dataSource: [],
      originalData: [],
      searchOriginalData: [],
      searchValue: ""
    };
  }

  componentDidMount() {
    let originalResponse = dataReorganization(projectOverviewData);
    this.setState({
      projectColumns2: originalResponse.columns,
      searchOriginalData: originalResponse.data,
      originalData: originalResponse.data,
      columns_backend: originalResponse.columns,
      plainOptions: originalResponse.plainOptions,
      total: originalResponse.data.length
    });

    this.getData(
      originalResponse.data,
      this.state.current,
      this.state.pageSize
    );
  }

  searchChange = value => {
    const arr = [];
    searchMethod(
      this.state.originalData,
      this.state.projectColumns2,
      value,
      arr
    );
    this.getData(arr, 1, this.state.pageSize);
    this.setState({
      searchValue: value,
      searchOriginalData: arr
    });
  };

  getData = (data, current, pageSize) => {
    let response = pagingMethod(data, current, pageSize);
    this.setState({
      dataSource: response.dataSource,
      total: data.length,
      current: response.current,
      pageSize: response.pageSize
    });
  };

  handleTableChange = value => {
    this.setState({
      current: value.current,
      pageSize: value.pageSize
    });
    this.getData(this.state.searchOriginalData, value.current, value.pageSize);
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

  downloadClick = value => {};

  callback = () => {};

  render() {
    const {
      data1,
      dataSource,
      data3,
      projectColumns,
      projectColumns2,
      plainOptions,
      total,
      current,
      pageSize
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent firstTitle="项目概况" />
        <div className="analysis-content tabs-modify">
          <Tabs defaultActiveKey="1" onChange={this.callback}>
            <TabPane tab="项目信息" key="1">
              <div className="project-overview other-table-container">
                <Table
                  columns={projectColumns}
                  dataSource={data1}
                  bordered
                  pagination={false}
                  showHeader={false}
                />
              </div>
            </TabPane>
            <TabPane tab="样本信息" key="2">
              <div
                className="project-overview other-table-container"
                style={{ paddingBottom: "140px" }}
              >
                <div style={{ width: "60%" }}>
                  <TableTitleComponent
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    downloadClick={this.downloadClick}
                    searchChange={this.searchChange}
                    downloadOptions={["TSV"]}
                  />
                </div>
                <ConfigProvider locale={locale}>
                  <Table
                    columns={projectColumns2}
                    dataSource={dataSource}
                    onChange={this.handleTableChange}
                    bordered
                    pagination={{
                      total: total,
                      current: current,
                      pageSize: pageSize,
                      pageSizeOptions: ["10", "20", "30", "40"],
                      showSizeChanger: true,
                      showQuickJumper: true,
                      showTotal: count => {
                        return "共 " + count + " 条";
                      }
                    }}
                    rowKey={(record, index) => `tableKey${index}`}
                  />
                </ConfigProvider>
              </div>
            </TabPane>
            <TabPane tab="分析参数" key="3">
              <div className="project-overview other-table-container">
                <Table
                  columns={projectColumns}
                  dataSource={data3}
                  bordered
                  pagination={false}
                  showHeader={false}
                />
              </div>
            </TabPane>
          </Tabs>
        </div>
      </div>
    );
  }
}
export default ProjectOverview;
