import React, { Component } from "react";
import { Tabs, Icon, Select, Collapse, Button, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import { customPanelStyle } from "../../../utils/utils";
import { IconFont } from "../../common/IconFontComponent";
import store from "../../../redux/config/Store";
import Zmage from "react-zmage";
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

class SequentialDenoising extends Component {
  constructor(props) {
    super(props);
    this.state = {
      defaultCurrent: 1,
      current: 1,
      total: 0,
      pageSize: 10,
      tableFile: "",
      downloadOptions: [],
      tableOptions: [],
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
      searchValue: "",
      plainOptions: [],
      columns: [],
      columns_backend: [],
      originalData: [],
      searchOriginalData: [],
      dataSource: [],
      isImage: true,
      img_data: "",
      png_url: "",
      pdf_url: "",
      reSet: false,
      loading: false
    };
  }

  componentDidMount() {
    let param = {
      project_id: store.getState().paramData.param_data.project_id
    };
    this.dataFromRequest(param);
  }

  dataFromRequest = param => {
    this.setState({
      loading: true
    });
    handleFetchPostJson(processApi.sequentialDenoisingApi, param).then(res => {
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
            reSet: true,
            img_data: res.data.img_data,
            png_url: res.data.png_url,
            pdf_url: res.data.pdf_url,
            downloadOptions: res.data.table.down_table,
            tableOptions: res.data.select_content,
            tableFile: res.data.select_content[0],
            loading: false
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
    let arr = [];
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
      tableFile: value
    });
  };

  callback = key => {
    if (key === "secondTab") {
      this.setState(
        {
          reSet: true
        },
        () => {
          this.state.reSet = false;
        }
      );
    }
  };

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
      isImage,
      downloadOptions,
      reSet,
      img_data,
      png_url,
      pdf_url,
      loading
    } = this.state;
    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="序列处理分析"
          secondTitle="序列去噪或聚类"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <Tabs defaultActiveKey="firstTab" onChange={this.callback}>
              <TabPane
                tab={
                  <span>
                    <IconFont icon="icon-form" style={{ marginRight: "5px" }} />
                    序列去噪/聚类统计
                  </span>
                }
                key="firstTab"
              >
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    title="每样本测序量统计表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    downloadOptions={downloadOptions}
                    reSet={reSet}
                  />
                  <TableComponent
                    current={current}
                    pageSize={pageSize}
                    total={total}
                    onTableChange={this.onTableChange}
                    columns={columns}
                    dataSource={dataSource}
                    loading={loading}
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
                key="secondTab"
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
                      <Select value={tableFile} onChange={this.selectChange}>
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

export default SequentialDenoising;
