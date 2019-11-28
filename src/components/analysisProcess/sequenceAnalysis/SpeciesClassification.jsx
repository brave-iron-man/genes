import React, { Component } from "react";
import { Tabs, Icon, Select, Collapse, Button, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import { IconFont } from "../../common/IconFontComponent";
import store from "../../../redux/config/Store";
import Zmage from "react-zmage";
import { customPanelStyle } from "../../../utils/utils";
import {
  pagingMethod,
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce
} from "../../../utils/tableMethods";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Option } = Select;
const { Panel } = Collapse;

class SpeciesClassification extends Component {
  constructor(props) {
    super(props);
    this.state = {
      defaultCurrent: 1,
      current: 1,
      pageSize: 10,
      total: 0,
      otuData: "",
      downloadOptions: [],
      tableOptions: [],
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
      searchValue: "",
      plainOptions: [],
      columns: [],
      columns_backend: [],
      originalData: [],
      searchOriginalData: [],
      dataSource: [],
      img_data: "",
      png_url: "",
      pdf_url: "",
      isImage: true,
      reSet: false
    };
  }

  componentDidMount() {
    let param = {
      project_id: store.getState().paramData.param_data.project_id
    };
    this.dataFromRequest(param);
  }

  dataFromRequest = param => {
    handleFetchPostJson(processApi.speciesClassificationApi, param).then(
      res => {
        if (res.data && res.data.code === 2000) {
          let table_data = res.data.table.table_data || [];
          let originalResponse = dataReorganization(table_data);
          this.setState(
            {
              columns: originalResponse.columns,
              searchOriginalData: originalResponse.data,
              originalData: originalResponse.data,
              columns_backend: originalResponse.columns,
              plainOptions: originalResponse.plainOptions,
              total: originalResponse.data.length,
              img_data: res.data.img_data,
              png_url: res.data.png_url,
              pdf_url: res.data.pdf_url,
              reSet: true,
              downloadOptions: res.data.table.down_table,
              tableOptions: res.data.select_content,
              otuData: res.data.select_content[0]
            },
            () => {
              this.state.reSet = false;
            }
          );
          this.getData(
            originalResponse.data,
            this.state.current,
            this.state.pageSize
          );
        } else {
          message.error(res.data.message);
        }
      }
    );
  };

  searchChangeDebounce = debounce(value => {
    this.searchChange(value);
  });

  searchChange = value => {
    const arr = [];
    searchMethod(this.state.originalData, this.state.columns, value, arr);
    this.getData(arr, this.state.defaultCurrent, this.state.pageSize);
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

  onTableChange = (current, pageSize) => {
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

  selectChange = value => {
    this.setState({
      otuData: value
    });
  };

  submitClick = () => {};

  render() {
    const {
      tableOptions,
      collapseData,
      otuData,
      columns,
      current,
      pageSize,
      total,
      dataSource,
      plainOptions,
      isImage,
      downloadOptions,
      img_data,
      png_url,
      pdf_url,
      reSet
    } = this.state;
    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="序列处理分析"
          secondTitle="物种分类学注释"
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
                    注释统计图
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
              <TabPane
                tab={
                  <span>
                    <IconFont icon="icon-form" style={{ marginRight: "5px" }} />
                    注释统计表
                  </span>
                }
                key="secondTab"
              >
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    title="物种分类学注释结果统计表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    downloadOptions={downloadOptions}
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
                      <Select value={otuData} onChange={this.selectChange}>
                        {tableOptions.map(item => {
                          return (
                            <Option value={item} key={item}>
                              {item}
                            </Option>
                          );
                        })}
                      </Select>
                    </div>
                  </div>
                  <div className="button-container">
                    {tableOptions.length === 1 || tableOptions.length === 0 ? (
                      <Button disabled>运行</Button>
                    ) : (
                      <Button
                        className="form-content-button"
                        onClick={this.submitClick}
                      >
                        运行
                      </Button>
                    )}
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
