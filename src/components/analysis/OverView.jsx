import React, { Component } from "react";
import { Tooltip, message, Modal } from "antd";
import { handleFetchGet } from "../../request/request";
import { history } from "../../App";
import { getLocalStorage } from "@util/commonMethod";
import "../../style/overView";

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

  toDirect = id => {
    if (!getLocalStorage("token")) {
      message.warning("请先登录！");
      return;
    }
    this.setState({
      visible: true
    });
    handleFetchGet(`manager/demo/${id}`)
      .then(res => {
        if (res.data.code === 2000) {
          this.setState(
            {
              visible: false
            },
            () => {
              let project_id = res.data.payload.data.project_id,
                type = project_id.substr(0, 2);
              if (id <= 2) {
                history.push({
                  pathname: direct_obj[type].url,
                  state: {
                    type: direct_obj[type].type,
                    project_id: project_id
                  }
                });
              } else if (id >= 3 && id <= 7) {
                window.open(
                  `${direct_obj[type].url}?project_id=${project_id}${
                    direct_obj[type].type !== undefined
                      ? `&type=${direct_obj[type].type}`
                      : ""
                  }`,
                  "_blank"
                );
              } else {
                message.warning("暂时不能跳转");
              }
            }
          );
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

  render() {
    const { list_data, visible } = this.state;
    return (
      <div className="analysis-overView-container">
        <div className="top-container">产品总览</div>
        <div className="overView-container">
          {list_data.map((item, index) => {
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
                    onClick={() => this.toDirect(item.id)}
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
          visible={visible}
          onCancel={this.handleCancel}
        >
          <p>正在生成，请稍后......</p>
        </Modal>
      </div>
    );
  }
}

export default OverView;
