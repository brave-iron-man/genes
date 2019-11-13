import React, { Component } from "react";
import HeaderComponent from "../common/analysisCommon/HeaderComponent";
import { Tabs, Table } from "antd";
import TableTitleComponent from "../common/analysisCommon/TableTitleComponent";
import { checkBoxChangeMethod } from "../../utils/tableMethods";

const { TabPane } = Tabs;

class ProjectOverview extends Component {
  constructor(props) {
    super(props);
    this.state = {
      projectColumns: [
        {
          title: "Name",
          dataIndex: "name",
          width: 200
        },
        {
          title: "detail",
          dataIndex: "detail",
          width: 640,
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
      plainOptions: ["sample-id", "Treat1", "Description"],
      projectColumns2: [
        {
          title: "sample-id",
          dataIndex: "sampleId",
          width: 260,
          align: "center"
        },
        {
          title: "Treat1",
          dataIndex: "Treat1",
          width: 260,
          align: "center"
        },
        {
          title: "Description",
          dataIndex: "Description",
          width: 250,
          align: "center"
        }
      ],
      data1: [
        {
          key: 1,
          name: "项目编号",
          detail: "PJXXXXXX"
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
      columns_backend: []
    };
  }

  componentDidMount() {
    this.setState({
      columns_backend: this.state.projectColumns2
    });
  }

  checkBoxChange = value => {
    const new_columns = [];
    const columns_backend = this.state.columns_backend;
    checkBoxChangeMethod(value, columns_backend, new_columns);
    this.setState({
      projectColumns2: new_columns
    });
  };

  downloadClick = value => {};

  callback = () => {};

  render() {
    const {
      data1,
      data2,
      data3,
      projectColumns,
      projectColumns2,
      plainOptions
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent firstTitle="项目概况" />
        <div className="analysis-content tabs-modify">
          <Tabs defaultActiveKey="1" onChange={this.callback}>
            <TabPane tab="样本信息" key="1">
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
              <div className="project-overview other-table-container">
                <div style={{ width: "60%" }}>
                  <TableTitleComponent
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    downloadClick={this.downloadClick}
                  />
                </div>

                <Table
                  columns={projectColumns2}
                  dataSource={data2}
                  pagination={false}
                />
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
