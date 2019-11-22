import React, { Component } from "react";
import { Tabs, Icon, Select, Collapse, Input } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { customPanelStyle } from "../../../utils/utils";
import store from "../../../redux/config/Store";
import { IconFont } from "../../common/IconFontComponent";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Option } = Select;
const { Panel } = Collapse;

class ConstructionTrees extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      classificationLevel: "phylum",
      abundanceRatio: ">1%",
      topData: "",
      collapseData: [
        {
          title: "功能简介",
          content:
            "使用“qiime phylogeny align-to-tree-mafft-fasttree”的分析流程，调用mafft (Katoh, 2002)进行多序列对齐，并mask无系统发育信息的部分，再调用FastTree (Price et al., 2009)构建了系统发育树，生成树文件。"
        },
        {
          title: "图表注解",
          content: {
            graphic_annotation:
              "树文件以Newick格式保存 (https://en.wikipedia.org/wiki/Newick_format)， 可使用MEGA (http://www.megasoftware.net/)， FigTree (http://tree.bio.ed.ac.uk/software/figtree/)或 TopiaryExplorer(http://topiaryexplorer.sourceforge.net/)等软件打开和编辑。",
            table_notes: "无"
          }
        }
      ],
      isImage: false,
      tree_file_url: ""
    };
  }

  componentDidMount() {
    this.setState({
      project_id: store.getState().paramData.param_data.project_id
    });
    let param = {
      project_id: store.getState().paramData.param_data.project_id
    };
    this.dataFromRequest(param);
  }

  dataFromRequest = param => {
    handleFetchPostJson(processApi.constructionTreesApi, param).then(res => {
      if (res.data && res.data.code === 2000) {
        this.setState({
          tree_file_url: res.data.tree_file_url
        });
      }
    });
  };

  downLoadTreeFile = () => {
    window.location.href = this.state.tree_file_url;
  };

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
    const {
      collapseData,
      classificationLevel,
      abundanceRatio,
      isImage
    } = this.state;
    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="序列处理分析"
          secondTitle="构建系统发育树"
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
                  {isImage && <DownloadComponent />}
                  <div className="image-container">
                    {isImage ? (
                      <div className="image">
                        <img src="" alt="" />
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
                key="2"
              >
                <div className="project-overview">
                  <a onClick={this.downLoadTreeFile}>点击下载树文件</a>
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
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={collapseData} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  {/* <div className="form-container">
                    <div className="element-detail">
                      <span className="form-content-label">分类水平</span>
                      <Select
                        defaultValue={classificationLevel}
                        onChange={value =>
                          this.selectChange("classificationLevel", value)
                        }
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
                      <span className="form-content-label">丰度比例</span>
                      <Select
                        defaultValue={abundanceRatio}
                        onChange={value =>
                          this.selectChange("abundanceRatio", value)
                        }
                      >
                        <Option value=">1%">>1%</Option>
                        <Option value=">2%">>2%</Option>
                        <Option value=">3%">>3%</Option>
                        <Option value=">4%">>4%</Option>
                        <Option value=">5%">>5%</Option>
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
                  </div> */}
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

export default ConstructionTrees;
