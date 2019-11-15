import React, { Component } from "react";
import { Tabs, Icon, Select, Collapse } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import { customPanelStyle } from "../../../utils/utils";
import { IconFont } from "../../common/IconFontComponent";
import {
  pagingMethod,
  checkBoxChangeMethod,
  searchMethod
} from "../../../utils/tableMethods";
import { sequentialDenoisingData } from "../data";

const { TabPane } = Tabs;
const { Option } = Select;
const { Panel } = Collapse;

class SequentialDenoising extends Component {
  constructor(props) {
    super(props);
    this.state = {
      current: 1,
      total: 0,
      pageSize: 10,
      tableFile: "table1",
      searchValue: "",
      tableOptions: [
        {
          name: "table1",
          value: "table1"
        },
        {
          name: "table2",
          value: "table2"
        },
        {
          name: "table3",
          value: "table3"
        },
        {
          name: "table4",
          value: "table4"
        },
        {
          name: "table5",
          value: "table5"
        }
      ],
      plainOptions: [
        "SampleID",
        "Input",
        "Filtered",
        "Denoised",
        "Merged",
        "Non-chimeric",
        "Non-singleton"
      ],
      collapseData: [
        {
          title: "功能简介",
          content:
            "主要使用DADA2方法或者Vsearch方法对序列进行去引物，质量过滤，去噪，拼接和去嵌合体等步骤。"
        },
        {
          title: "图表注解",
          content: {
            graphic_annotation: "横坐标为序列的长度，纵坐标为序列的数目。",
            table_notes:
              "表中第一列为样本名；第二列为原始数据量；第三列为去除低质量序列后的数据量；第四列为去噪后的序列数据量，即有效序列量；第五列为拼接后的序列量，第六列为去除嵌合体后序列量，即为高质量序列量；第七列为去除singleton后的序列量。"
          }
        }
      ],
      columns: [
        {
          title: "SampleID",
          dataIndex: "SampleID",
          align: "center"
        },
        {
          title: "Input",
          dataIndex: "Input",
          align: "center"
        },
        {
          title: "Filtered",
          dataIndex: "Filtered",
          align: "center"
        },
        {
          title: "Denoised",
          dataIndex: "Denoised",
          align: "center"
        },
        {
          title: "Merged",
          dataIndex: "Merged",
          align: "center"
        },
        {
          title: "Non-chimeric",
          dataIndex: "Non_chimeric",
          align: "center"
        },
        {
          title: "Non-singleton",
          dataIndex: "Non_singleton",
          align: "center"
        }
      ],
      columns_backend: [],
      dataSource: [],
      originalData: [],
      searchOriginalData: [],
      isImage: true
    };
  }

  componentDidMount() {
    this.getData(
      sequentialDenoisingData,
      this.state.current,
      this.state.pageSize
    );
    this.setState({
      columns_backend: this.state.columns,
      originalData: sequentialDenoisingData,
      total: sequentialDenoisingData.length,
      searchOriginalData: sequentialDenoisingData
    });
  }

  searchChange = value => {
    const arr = [];
    searchMethod(this.state.originalData, this.state.columns, value, arr);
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

  selectChange = value => {
    this.setState({
      tableFile: value
    });
  };

  onTableChange = (current, pageSize) => {
    this.setState({
      current: current,
      pageSize: pageSize
    });
    this.getData(this.state.searchOriginalData, current, pageSize);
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

  downloadClick = value => {};

  downloadImage = value => {};

  submitClick = () => {};

  render() {
    const {
      tableOptions,
      collapseData,
      tableFile,
      current,
      pageSize,
      total,
      columns,
      plainOptions,
      dataSource,
      isImage
    } = this.state;
    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="序列处理分析"
          secondTitle="序列去噪或聚类"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane
                tab={
                  <span>
                    <IconFont icon="icon-form" style={{ marginRight: "5px" }} />
                    序列去噪/聚类统计
                  </span>
                }
                key="1"
              >
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    downloadClick={this.downloadClick}
                    searchChange={this.searchChange}
                  />
                  <TableComponent
                    current={current}
                    pageSize={pageSize}
                    total={total}
                    onTableChange={this.onTableChange}
                    columns={columns}
                    dataSource={dataSource}
                  />
                </div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-image"
                      style={{ marginRight: "5px" }}
                    />
                    序列分布与统计图
                  </span>
                }
                key="2"
              >
                <div className="project-overview">
                  <DownloadComponent downloadImage={this.downloadImage} />
                  <div className="image-container">
                    {isImage ? (
                      <div className="image">
                        <img src={require("../chartImages/u891.png")} alt="" />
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
                  <div className="form-container">
                    <div className="element-detail">
                      <span className="form-content-label">表格文件</span>
                      <Select
                        defaultValue={tableFile}
                        onChange={this.selectChange}
                      >
                        {tableOptions.map(item => {
                          return (
                            <Option value={item.value} key={item.value}>
                              {item.name}
                            </Option>
                          );
                        })}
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

export default SequentialDenoising;
