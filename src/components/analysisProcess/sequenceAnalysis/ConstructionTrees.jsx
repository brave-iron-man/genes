import React, { Component } from "react";
import { Tabs, Icon, Collapse, Table, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { customPanelStyle } from "../../../utils/utils";
import store from "../../../redux/config/Store";
import { IconFont } from "../../common/IconFontComponent";
import processApi from "../../../fetch/processApi";
import { constructionTrees_data } from "../../../utils/collapseData";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const columns = [
  {
    title: "名称",
    dataIndex: "name"
  },
  {
    title: "下载链接",
    dataIndex: "download"
  }
];

// 树名中英转换
const treeObj = {
  "unrooted_tree.tre": "无根树文件",
  "rooted_tree.tre": "有根树文件",
  "unrooted_tree.qza": "无根树的QIIME2格式文件",
  "rooted_tree.qza": "有根树的QIIME2格式文件"
};
class ConstructionTrees extends Component {
  constructor(props) {
    super(props);
    this.state = {
      topData: "",
      // tree_file_url: "",
      dataSource: []
    };
  }

  componentDidMount() {
    const param_data = store.getState().paramData.param_data;
    let param = {
      project_id: param_data ? param_data.project_id : ""
    };
    // this.dataFromRequest(param);
    this.getTree(param);
  }

  // dataFromRequest = param => {
  //   handleFetchPostJson(processApi.constructionTreesApi, param).then(res => {
  //     if (res.data && res.data.code === 2000) {
  //       this.setState({
  //         tree_file_url: res.data.tree_file_url
  //       });
  //     }
  //   });
  // };

  // 获取各种树文件
  getTree = param => {
    handleFetchPostJson(processApi.tree, param)
      .then(res => {
        if (res && res.data.code === 2000) {
          let dataSource = [];
          res.data.table.forEach((item, index) => {
            dataSource.push({
              key: item.name,
              name: treeObj[item.name],
              download: (
                <a onClick={() => this.download(item.url)}>{item.name}</a>
              )
            });
          });
          this.setState({
            dataSource: dataSource
          });
        } else {
          message.error(res.data.message);
        }
      })
      .catch(err => {
        message.error("获取数据失败！");
      });
  };
  download = url => {
    if (!url) {
      message.error(
        "ITS项目和功能基因项目，一般情况下不进行建树，因而此分析不可用！"
      );
      return;
    } else {
      location.href = url;
    }
  };
  // downLoadTreeFile = () => {
  //   window.location.href = this.state.tree_file_url;
  // };

  selectChange = (name, value) => {
    this.setState({ [name]: value });
  };

  inputChange = e => {
    this.setState({
      topData: e.target.value
    });
  };

  submitClick = () => {};

  render() {
    const { dataSource } = this.state;
    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="序列处理分析"
          secondTitle="构建系统发育树"
          // detail={{ ...this.props.param_data.callbackParams }}
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <Tabs defaultActiveKey="firstTab" className="lp-content-center">
              {/* <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-image"
                      style={{ marginRight: "5px" }}
                    />
                    图(Figures)
                  </span>
                }
                key="firstTab"
              >
                <div className="project-overview">
                  <div
                    style={{
                      position: "absolute",
                      left: "50%",
                      top: "50%",
                      transform: "translate(-50%, -50%)",
                      textAlign: "center"
                    }}
                  >
                    <img
                      style={{ width: 200 }}
                      src={require("../../../image/no_image.png")}
                    />
                    <div>暂无图片</div>
                  </div>
                </div>
              </TabPane> */}
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-g_form"
                      style={{ marginRight: "5px" }}
                    />
                    表(Tables)
                  </span>
                }
                key="secondTab"
              >
                <div className="project-overview">
                  {/* <a onClick={this.downLoadTreeFile}>点击下载树文件</a> */}
                  <div style={{ textAlign: "center" }}>树文件下载列表</div>
                  <div style={{ marginTop: "20px" }}>
                    <Table
                      columns={columns}
                      dataSource={dataSource}
                      pagination={false}
                      bordered={true}
                    />
                  </div>
                  <div style={{ marginTop: "20px" }}>
                    <p>
                      树文件以Newick格式保存(
                      <a
                        target="_blank"
                        rel="noopener noreferrer"
                        href="https://en.wikipedia.org/wiki/Newick_format"
                      >
                        https://en.wikipedia.org/wiki/Newick_format
                      </a>
                      )
                    </p>
                    <div>
                      可使用如下等软件打开
                      <div style={{ marginLeft: "10px" }}>
                        <p>
                          MEGA (
                          <a
                            target="_blank"
                            rel="noopener noreferrer"
                            href="http://www.megasoftware.net/"
                          >
                            http://www.megasoftware.net/
                          </a>
                          )
                        </p>
                        <p>
                          FigTree (
                          <a
                            target="_blank"
                            rel="noopener noreferrer"
                            href="http://tree.bio.ed.ac.uk/software/figtree/"
                          >
                            http://tree.bio.ed.ac.uk/software/figtree/
                          </a>
                          )
                        </p>
                        <p>
                          TopiaryExplorer (
                          <a
                            target="_blank"
                            rel="noopener noreferrer"
                            href="http://topiaryexplorer.sourceforge.net/"
                          >
                            http://topiaryexplorer.sourceforge.net/
                          </a>
                          )
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <Tabs defaultActiveKey="1">
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={constructionTrees_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div
                    style={{ textAlign: "center", color: "rgb(204, 204, 204)" }}
                  >
                    暂无设置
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
                      disabled
                      header="全局调整"
                      key="1"
                      style={customPanelStyle}
                    ></Panel>
                    <Panel
                      disabled
                      header="主标题设置"
                      key="2"
                      style={customPanelStyle}
                    ></Panel>
                    <Panel
                      disabled
                      header="X轴设置"
                      key="3"
                      style={customPanelStyle}
                    ></Panel>
                    <Panel
                      disabled
                      header="Y轴设置"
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

export default ConstructionTrees;
