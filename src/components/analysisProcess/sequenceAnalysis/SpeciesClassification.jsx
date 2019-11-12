import React, { Component } from "react";
import { Tabs, Icon, Select, Collapse } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import {
  customPanelStyle,
  pagingMethods,
  checkBoxChangeMethod,
  searchMethod
} from "../../../utils/utils";
import { data } from "./data";

const { TabPane } = Tabs;
const { Option } = Select;
const { Panel } = Collapse;

class SpeciesClassification extends Component {
  constructor(props) {
    super(props);
    this.state = {
      current: 1,
      pageSize: 10,
      total: 0,
      otuData: "table1",
      dataSource: [],
      collapseData: [
        {
          title: "功能简介",
          content:
            "DADA2方法(Benjamin et al., 2016)主要进行去引物，质量过滤，去噪(denoise)，拼接和去嵌合体等步骤。它不再以相似度聚类，只进行去重(dereplication)或者说相当于以100%相似度聚类。使用DADA2质控后产生的每个去重的序列称为ASVs (amplicon sequence variants)，或称为特征序列(对应于OTU代表序列)，而这些序列在样本中的丰度表称为特征表(对应于OTU表)。"
        },
        {
          title: "图表注解",
          content: {
            graphic_annotation:
              "横坐标依据样本名排列，纵坐标为各样本中，只能分类至门、纲、目、科、属、种各分类水平的ASV/OTU数；通过该图可以了解物种注释的分辨率，属、种水平的柱子越长，门水平柱子越短，表明注释的分辨率越高。",
            table_notes:
              "“Phylum”、 “Class”、 “Order”、 “Family”、 “Genus”、 “Species” 分别对应各样本中能分类至门、纲、目、科、属、种的OTU数；“Unclassified”指未能归属到任何已知分类单元的ASV/OTU数目。"
          }
        }
      ],
      plainOptions: [
        "Sample",
        "Kingdom",
        "Phylum",
        "Class",
        "Order",
        "Family",
        "Genus",
        "Species",
        "Unclassified"
      ],
      columns: [
        {
          title: "Sample",
          dataIndex: "sample",
          align: "center"
        },
        {
          title: "Kingdom",
          dataIndex: "kingdom",
          align: "center"
        },
        {
          title: "Phylum",
          dataIndex: "phylum",
          align: "center"
        },
        {
          title: "Class",
          dataIndex: "class",
          align: "center"
        },
        {
          title: "Order",
          dataIndex: "order",
          align: "center"
        },
        {
          title: "Family",
          dataIndex: "family",
          align: "center"
        },
        {
          title: "Genus",
          dataIndex: "Genus",
          align: "center"
        },
        {
          title: "Species",
          dataIndex: "Species",
          align: "center"
        },
        {
          title: "Unclassified",
          dataIndex: "Unclassified",
          align: "center"
        }
      ],
      data: [],
      columns_backend: [],
      columns_filter: []
    };
  }

  componentDidMount() {
    const { columns_filter, columns } = this.state;
    for (let i = 0; i < columns.length - 1; i++) {
      columns_filter.push(columns[i]["dataIndex"]);
    }
    this.getData(data, this.state.current, this.state.pageSize);
    this.setState({
      data: data,
      total: data.length,
      columns_backend: this.state.columns,
      columns_filter: columns_filter
    });
  }

  inputChange = value => {
    const arr = [];
    searchMethod(data, this.state.columns_filter, value, arr);
    console.log(arr);
    this.setState({
      searchValue: value
    });
  };

  getData = (data, current, pageSize) => {
    let response = pagingMethods(data, current, pageSize);
    this.setState({
      dataSource: response.dataSource
    });
  };

  selectChange = value => {
    this.setState({
      otuData: value
    });
  };

  onTableChange = (current, pageSize) => {
    this.setState({
      current: current,
      pageSize: pageSize
    });
    this.getData(data, current, pageSize);
  };

  checkBoxChange = value => {
    const new_columns = [];
    const columns_backend = this.state.columns_backend;
    checkBoxChangeMethod(value, columns_backend, new_columns);
    this.setState({
      columns: new_columns
    });
    console.log(new_columns);
  };

  downloadClick = value => {};

  downloadImage = value => {};

  submitClick = () => {};

  render() {
    const {
      collapseData,
      otuData,
      columns,
      current,
      pageSize,
      total,
      dataSource,
      plainOptions
    } = this.state;
    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="序列处理分析"
          secondTitle="物种分类学注释"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane
                tab={
                  <span>
                    <Icon type="picture" />
                    注释统计图
                  </span>
                }
                key="1"
              >
                <div className="project-overview">
                  <DownloadComponent downloadImage={this.downloadImage} />
                  <div className="image-container">
                    <img src={require("../chartImages/u1017.png")} alt="" />
                  </div>
                </div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <Icon type="table" />
                    注释统计表
                  </span>
                }
                key="2"
              >
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    downloadClick={this.downloadClick}
                    inputChange={this.inputChange}
                  />
                  <TableComponent
                    dataSource={dataSource}
                    columns={columns}
                    current={current}
                    pageSize={pageSize}
                    total={total}
                    onTableChange={this.onTableChange}
                  />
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
                      <span className="form-content-label">OTU表格</span>
                      <Select
                        defaultValue={otuData}
                        onChange={this.selectChange}
                      >
                        <Option value="table1">table1</Option>
                        <Option value="table2">table2</Option>
                        <Option value="table3">table3</Option>
                        <Option value="table4">table4</Option>
                        <Option value="table5">table5</Option>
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

export default SpeciesClassification;
