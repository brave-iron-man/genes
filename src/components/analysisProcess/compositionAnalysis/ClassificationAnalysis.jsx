import React, { Component } from "react";
import { Tabs, Icon, Select, Collapse, Input, Radio } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { checkBoxChangeMethod } from "../../../utils/tableMethods";

const { TabPane } = Tabs;
const { Option } = Select;
const { Panel } = Collapse;

class ClassificationAnalysis extends Component {
  constructor(props) {
    super(props);
    this.state = {
      current: 1,
      pageSize: 10,
      total: 100,
      radioValue: 1,
      groupLevel: "grouped",
      classificationLevel: "phylum",
      topData: "",
      collapseData: [
        {
          title: "功能简介",
          content:
            "通过对抽平后的ASV/OTU表格进行统计，获得每个样本中的微生物群落在各分类水平的具体组成表，并直观地展示不同样本各分类水平的分类单元数量。"
        },
        {
          title: "图表注解",
          content: {
            graphic_annotation:
              "横坐标依据样本名排列，纵坐标为门、纲、目、科、属、种六个水平各自含有的分类单元数。",
            table_notes: "无"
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
      dataSource: [],
      columns_backend: []
    };
  }

  componentDidMount() {
    this.setState({
      columns_backend: this.state.columns
    });
  }

  radioChange = e => {
    this.setState({
      radioValue: e.target.value
    });
  };

  selectChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  inputChange = e => {
    this.setState({
      topData: e.target.value
    });
  };

  onTableChange = (current, pageSize) => {
    this.setState({
      current: current,
      pageSize: pageSize
    });
  };

  downloadImage = value => {};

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
      radioValue,
      classificationLevel,
      groupLevel,
      current,
      pageSize,
      total,
      plainOptions,
      dataSource,
      columns
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="物种组成分析"
          secondTitle="分类学组成分析"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-image"
                      style={{ marginRight: "5px" }}
                    />
                    结果统计图
                  </span>
                }
                key="1"
              >
                <div className="project-overview">
                  <DownloadComponent downloadImage={this.downloadImage} />
                  <div className="image-container">
                    <img src={require("../chartImages/u1750.png")} alt="" />
                  </div>
                </div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <IconFont icon="icon-form" style={{ marginRight: "5px" }} />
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
                    current={current}
                    total={total}
                    pageSize={pageSize}
                    columns={columns}
                    dataSource={dataSource}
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
                      <span className="form-content-label">分类水平</span>
                      <Select
                        defaultValue={classificationLevel}
                        onChange={value => {
                          this.selectChange("classificationLevel", value);
                        }}
                      >
                        <Option value="phylum">phylum</Option>
                        <Option value="class">class</Option>
                        <Option value="order">order</Option>
                        <Option value="family">family</Option>
                        <Option value="genus">genus</Option>
                        <Option value="species">species</Option>
                      </Select>
                    </div>
                    <div className="element-detail">
                      <span className="form-content-label">分组水平</span>
                      <Select
                        defaultValue={groupLevel}
                        onChange={value =>
                          this.selectChange("groupLevel", value)
                        }
                      >
                        <Option value="grouped">grouped</Option>
                        <Option value="ungrouped">ungrouped</Option>
                      </Select>
                    </div>
                    <div className="element-detail">
                      <span className="form-content-label input-label">
                        微生物丰度TOP
                      </span>
                      <Input
                        addonBefore="TOP"
                        defaultValue=""
                        onChange={this.inputChange}
                      />
                    </div>
                    <div className="element-detail">
                      <span className="form-content-label">添加趋势线</span>
                      <Radio.Group
                        value={radioValue}
                        onChange={this.radioChange}
                      >
                        <Radio value={1}>是</Radio>
                        <Radio value={2}>否</Radio>
                      </Radio.Group>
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

export default ClassificationAnalysis;
