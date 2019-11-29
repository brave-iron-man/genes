import React, { Component } from "react";
import { Tabs, Icon, Collapse, Radio, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  checkBoxChangeMethod,
  pagingMethod,
  searchMethod,
  dataReorganization,
  debounce
} from "../../../utils/tableMethods";
import store from "../../../redux/config/Store";
import Zmage from "react-zmage";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class LEfSe extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      defaultCurrent: 1,
      current: 1,
      pageSize: 10,
      total: 0,
      radioValue: "effect_size_rank",
      downloadOptions: [],
      collapseData: [
        {
          title: "功能简介",
          content:
            "主坐标分析(Principal coordinates analysis，PCoA)便是一种最经典的非约束排序(Classical Multidimensional Scaling，cMDScale)分析方法(Ramette, 2007)。它通过将样本距离矩阵经过投影后，在低维度空间进行展开，并最大限度地保留原始样本的距离关系。PCoA以样本距离为整体考虑，相比于主成分分析(Principal  analysis，PCA)，更符合生态学数据特征，因此作为排序分析手段，更为推荐使用。"
        },
        {
          title: "图表注解",
          content: {
            graphic_annotation:
              "LDA效应值柱状图：纵坐标为组间具有显著差异的分类单元，横坐标则以条形图直观地展示各分类单元的LDA分析对数得分值。分类单元按照得分值大小进行排序，以此描述它们在样本分组中的特异性。长度越长表明该分类单元的差异越显著，条形图的颜色指示了该分类单元所对应的丰度最高的样本分组。分类学分枝图：展示了样本群落中从门到属(从内圈到外圈)主要分类单元的分类等级关系。节点大小对应于该分类单元的平均相对丰度；空心节点代表组间差异不显著的分类单元，而其它颜色(如绿色和红色)的节点则表明这些分类单元体现出显著的组间差异，且在该色所代表分组样本中丰度较高。字母则标识了组间存在显著差异的分类单元的名称。相对丰度分布: 对于组间具有显著差异的分类单元，LEfSe还能展示其在不同样本分组(以“class”标识)中的相对丰度分布，并分别以实线和虚线标识该分类单元在每一分组中的相对丰度平均值和中位值，从而直观展示组间差异。",
            table_notes:
              "第一列为样本群落中从门到属的所有分类单元列表，LEfSe会逐一判断这些分类单元的组间差异是否具有统计学显著性。后四列分别为各分类单元的最高组内相对丰度均值(为对数转换值)，其对应的分组标签名、LDA效应量大小(默认要求> 2)以及P值(默认< 0.05)。然而，如果该分类单元未体现出显著的组间差异"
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
      png_url: "",
      pdf_url: "",
      img_data: "",
      more_download: "",
      reSet: false,
      loading: false
    };
  }

  componentDidMount() {
    this.state.project_id = store.getState().paramData.param_data.project_id;
    let param = {
      project_id: store.getState().paramData.param_data.project_id,
      plot_type: this.state.radioValue
    };

    this.dataFromRequest(param, this.state.current, this.state.pageSize);
  }

  dataFromRequest = (param, current, pageSize) => {
    this.setState({
      loading: true
    });
    handleFetchPostJson(processApi.LEfSeApi, param).then(res => {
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
            downloadOptions: res.data.table.down_table,
            img_data: res.data.img_data,
            png_url: res.data.png_url,
            pdf_url: res.data.pdf_url ? res.data.pdf_url : "",
            more_download: res.data.more_download ? res.data.more_download : "",
            reSet: true,
            loading: false
          },
          () => {
            this.state.reSet = false;
          }
        );
        this.getData(originalResponse.data, current, pageSize);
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
    const arr = [];
    searchMethod(this.state.originalData, this.state.columns, value, arr);
    this.getData(arr, this.state.defaultCurrent, this.state.pageSize);
    this.setState({
      searchValue: value,
      searchOriginalData: arr
    });
  };

  onTableChange = (current, pageSize) => {
    this.getData(this.state.searchOriginalData, current, pageSize);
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

  radioChange = e => {
    this.setState({ radioValue: e.target.value });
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

  downloadMoreFile = () => {
    window.location.href = this.state.more_download;
  };

  submitClick = () => {
    let param = {
      project_id: this.state.project_id,
      plot_type: this.state.radioValue
    };
    this.dataFromRequest(param, this.state.defaultCurrent, this.state.pageSize);
  };

  render() {
    const {
      collapseData,
      radioValue,
      current,
      total,
      pageSize,
      columns,
      plainOptions,
      dataSource,
      isImage,
      downloadOptions,
      png_url,
      pdf_url,
      img_data,
      reSet,
      more_download,
      loading
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="物种差异与标志物种分析"
          secondTitle="LEfSe分析"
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
                    结果统计图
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

                        {more_download !== "" && (
                          <div style={{ textAlign: "left" }}>
                            <a onClick={this.downloadMoreFile}>
                              点击下载更多图片
                            </a>
                          </div>
                        )}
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
                    结果统计表
                  </span>
                }
                key="secondTab"
              >
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    title="LEfSe统计结果"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    downloadOptions={downloadOptions}
                    reSet={reSet}
                  />
                  <TableComponent
                    current={current}
                    total={total}
                    pageSize={pageSize}
                    onTableChange={this.onTableChange}
                    columns={columns}
                    dataSource={dataSource}
                    loading={loading}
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
                      <span className="form-content-label radio-label">
                        图表类型
                      </span>
                      <Radio.Group
                        value={radioValue}
                        onChange={this.radioChange}
                        className="radio-container"
                      >
                        <Radio value={"effect_size_rank"}>
                          LDA效应值柱状图
                        </Radio>
                        <Radio value={"cladogram"}>差类分析单元展示图</Radio>
                        <Radio value={"diff_taxa"}>相对丰度分布</Radio>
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
export default LEfSe;
