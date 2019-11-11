import React, { Component } from "react";
import { Tabs, Icon, Select, Collapse, Input } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import { customPanelStyle, checkBoxChangeMethod } from "../../../utils/utils";

const { TabPane } = Tabs;
const { Option } = Select;
const { Panel } = Collapse;

class AsvOtu extends Component {
  constructor(props) {
    super(props);
    this.state = {
      current: 1,
      pageSize: 10,
      total: 100,
      dataFile: "ASV",
      levelingDepth: "",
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
              "“Phylum”、 “Class”、 “Order”、 “Family”、 “Genus”、 “Species” 分别对应各样本中能分类至门、纲、目、科、属、种的OTU数；“Unclassified”指未能归属到任何已知分类单元的ASV/ OTU数目。"
          }
        }
      ],
      plainOptions: [
        "columns1",
        "columns2",
        "columns3",
        "columns4",
        "columns5"
      ],
      columns: [
        {
          title: "columns1",
          dataIndex: "columns1",
          align: "center"
        },
        {
          title: "columns2",
          dataIndex: "columns2",
          align: "center"
        },
        {
          title: "columns3",
          dataIndex: "columns3",
          align: "center"
        },
        {
          title: "columns4",
          dataIndex: "columns4",
          align: "center"
        },
        {
          title: "columns5",
          dataIndex: "columns5",
          align: "center"
        }
      ],
      columns_backend: [],
      dataSource: []
    };
  }

  componentDidMount() {
    this.setState({
      columns_backend: this.state.columns
    });
  }

  selectChange = value => {
    this.setState({
      dataFile: value
    });
  };

  inputChange = e => {
    this.setState({
      levelingDepth: e.target.value
    });
  };

  onTableChange = (current, pageSize) => {
    this.setState({
      current: current,
      pageSize: pageSize
    });
  };

  checkBoxChange = value => {
    const new_columns = [];
    const columns_backend = this.state.columns_backend;
    checkBoxChangeMethod(value, columns_backend, new_columns);
    this.setState({
      columns: new_columns
    });
  };

  downloadClick = value => {};

  submitClick = () => {};

  render() {
    const {
      collapseData,
      dataFile,
      current,
      total,
      pageSize,
      dataSource,
      columns,
      plainOptions
    } = this.state;
    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="序列处理分析"
          secondTitle="ASV/OTU表抽平"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane
                tab={
                  <span>
                    <Icon type="picture" />
                    结果统计图
                  </span>
                }
                key="1"
              >
                <div className="project-overview">此处为图片</div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <Icon type="table" />
                    结果统计表
                  </span>
                }
                key="2"
              >
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    downloadClick={this.downloadClick}
                  />
                  <TableComponent
                    onTableChange={this.onTableChange}
                    total={total}
                    current={current}
                    pageSize={pageSize}
                    columns={columns}
                    dataSource={dataSource}
                  />
                  <a>点击下载更多抽平表</a>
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
                      <span className="form-content-label">数据文件</span>
                      <Select defaultValue={dataFile}>
                        <Option value="ASV">ASV</Option>
                        <Option value="OTU">OTU</Option>
                      </Select>
                    </div>
                    <div className="element-detail">
                      <span className="form-content-label">抽平深度</span>
                      <Input
                        defaultValue=""
                        className="default-input"
                        onChange={this.inputChange}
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

export default AsvOtu;
