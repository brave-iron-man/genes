import React, { Component } from "react";
import { Tooltip, message, Modal } from "antd";
import { handleFetchGet } from "../../request/request";
import TR_api from "../../fetch/transcriptome";
import BSA_api from "../../fetch/bsaAnalysisApi";
import api from "../../fetch/fetch";
import { history } from "../../App";
import { getLocalStorage } from "@util/commonMethod";
import "../../style/overView";

const list_name = [
  "微生物",
  "转录组",
  "BSA",
  "单细胞",
  "宏基因",
  "非靶向代谢",
  "宏转录"
];
const list_key = ["MD", "TR", "BS", "SC", "MG", "MI", "MT"];
const api_obj = {
  MD: api.analysis_demo,
  TR: TR_api.trans_demo,
  BS: BSA_api.bsa_demo,
  SC: api.scb,
  MG: "index/metagenome/mg_demo/",
  MI: "index/untargeted/untargeted_demo",
  MT: "manager/demo/"
};
export const direct_obj = {
  MD: { url: "/analysisProcess/projectOverview", type: "inner" },
  TR: {
    url: "/transcriptomeProcess/transcriptomeOverview",
    type: "transcriptome"
  },
  BS: { url: "/bsaAnalysisProcess/bsaAnalysisOverview", type: "bsaAnalysis" },
  SC: { url: "/scbrowser" },
  MG: { url: "/metagenomeProcess/overview", type: "metagenome" },
  MI: { url: "/untargetedProcess/overview", type: "untargeted" },
  MT: { url: "/metagenomeProcess/overview", type: "macrotrans" }
};

const direct_arr = ["MD", "TR", "BS"];

class OverView extends Component {
  constructor(props) {
    super(props);
    this.state = {
      list_data: [],
      visible: false
    };
  }

  componentDidMount() {
    this.getSample();
  }

  getSample = () => {
    handleFetchGet("common/analysis/app_index/all").then(res => {
      if (res.data.code === 2000) {
        this.setState({
          list_data: res.data.apps_list
        });
      } else {
        message.error("暂无数据！");
      }
    });
  };

  toUntargeted = (type, project_id) => {
    this.setState({
      visible: false
    });
    window.open(
      `${direct_obj[type].url}?project_id=${project_id}${
        direct_obj[type].type !== undefined
          ? `&type=${direct_obj[type].type}`
          : ""
      }`,
      "_blank"
    );
  };

  toDirect = (value, id) => {
    if (!getLocalStorage("token")) {
      message.warning("请先登录！");
      return;
    }
    let type = "";
    list_name.forEach((item, index) => {
      if (value.includes(item)) {
        type = list_key[index];
      }
    });
    this.setState({
      visible: true
    });
    handleFetchGet(type == "MT" ? api_obj[type] + id : api_obj[type])
      .then(res => {
        if (res.data.code === 2000) {
          if (type == "MI") {
            if (res.data.get_demo) {
              this.toUntargeted(type, res.data.project_id);
            } else {
              this.timeOut = setTimeout(() => {
                this.toUntargeted(type, res.data.project_id);
              }, 15000);
            }
          } else {
            if (direct_arr.indexOf(type) !== -1) {
              history.push({
                pathname: direct_obj[type].url,
                state: {
                  type: direct_obj[type].type,
                  project_id: res.data.project_id
                }
              });
            } else {
              this.setState(
                {
                  visible: false
                },
                () => {
                  if (type == "MT") {
                    window.open(
                      `${direct_obj[type].url}?project_id=${
                        res.data.payload.data.project_id
                      }${
                        direct_obj[type].type !== undefined
                          ? `&type=${direct_obj[type].type}`
                          : ""
                      }`,
                      "_blank"
                    );
                  } else {
                    window.open(
                      `${direct_obj[type].url}?project_id=${
                        res.data.project_id
                      }${
                        direct_obj[type].type !== undefined
                          ? `&type=${direct_obj[type].type}`
                          : ""
                      }`,
                      "_blank"
                    );
                  }
                }
              );
            }
          }
        } else {
          message.error(res.data.message);
        }
      })
      .catch(() => {
        message.error("获取示例失败！");
      });
  };

  handleCancel = () => {
    this.setState({
      visible: false
    });
  };

  componentWillUnmount() {
    clearTimeout(this.timeOut);
  }

  render() {
    return (
      <div className="analysis-overView-container">
        <div className="top-container">产品总览</div>
        <div className="overView-container">
          {this.state.list_data.map((item, index) => {
            return (
              <div className="list-details" key={index}>
                <div className={`top-img background-image${index}`}>
                  <img src={item.app_image} />
                </div>
                <div className="title">
                  {item.app_name}
                  {item.new_or_old == "new" && (
                    <img src={require("../../image/new.png")} />
                  )}
                </div>
                <Tooltip placement="top" title={item.app_description}>
                  <div className="subtitle">
                    {item.app_description.substr(0, 35).length !==
                    item.app_description.length
                      ? item.app_description.substr(0, 35) + "..."
                      : item.app_description}
                  </div>
                </Tooltip>

                <div className="button-container">
                  <div
                    className="linear-gradient-btn-hover"
                    onClick={() => this.toDirect(item.app_name, item.id)}
                  >
                    立即体验
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <Modal
          title="温馨提示"
          footer={null}
          visible={this.state.visible}
          onCancel={this.handleCancel}
        >
          <p>正在生成，请稍后......</p>
        </Modal>
      </div>
    );
  }
}

export default OverView;
