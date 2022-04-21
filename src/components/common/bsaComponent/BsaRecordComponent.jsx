import React, { Component } from "react";
import { Icon, Select, Tooltip, message, Dropdown, Menu } from "antd";
import { IconFont } from "../IconFontComponent";
import api from "../../../fetch/bsaAnalysisApi";
import { handleFetchPostJson } from "../../../request/request";

const { Option } = Select;
const chapter_obj = {
  snpIndexCalculation: "5_snpIndex/5.1_snpIndexCalc-snpIndexCalc",
  snpIndexDistribution: "5_snpIndex/5.2_snpIndexPlot-snpIndexPlot",
  regionalAnalysisOfTargetTraits:
    "5_snpIndex/5.3_snpIndexTarget-snpIndexTarget",
  targetRegionGeneGo: "5_snpIndex/5.4_targetRegionGo-targetRegionGo",
  targetRegionGeneKegg: "5_snpIndex/5.5_targetRegionKegg-targetRegionKegg"
};

const exportArr = ["png", "pdf"];
const exportArrChart = ["png", "pdf", "svg"];

class BsaRecordComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      recordArr: ["origin"],
      spin: false
    };
  }
  componentDidMount() {
    this.getRecordData(this.props.project_id);
  }

  getRecordData = project_id => {
    const chapter =
      chapter_obj[
        window.location.pathname.split("/")[
          window.location.pathname.split("/").length - 1
        ]
      ].split("-")[1];
    handleFetchPostJson(api.record_list, {
      project_id: project_id,
      chapter: chapter
    }).then(res => {
      if (res.data.code === 2000) {
        this.setState({
          recordArr: res.data.record_list,
          spin: false
        });
      } else {
        message.error(res.data.message);
      }
    });
  };

  deleteClick = rnumber => {
    const obj =
      chapter_obj[
        window.location.pathname.split("/")[
          window.location.pathname.split("/").length - 1
        ]
      ];
    const chapter = obj.split("-")[1],
      long_chapter = obj.split("-")[0];
    handleFetchPostJson(api.del_record, {
      project_id: this.props.project_id,
      chapter: chapter,
      long_chapter: long_chapter,
      rnumber: rnumber
    }).then(res => {
      if (res.data.code === 2000) {
        message.success("删除成功");
        this.props.deleteCallback();
        this.getRecordData(this.props.project_id);
      } else {
        message.error(res.data.message);
      }
    });
  };

  reload = () => {
    this.setState({
      spin: true
    });
    this.getRecordData(this.props.project_id);
  };

  exportFile = type => {
    if (this.props.isChart) {
      this.props.exportFile(type);
    } else {
      window.location.href = this.props.download_file[`down_${type}`];
    }
  };

  render() {
    const { isReload, rnumber, deleteDisabled, isDownload, isChart } =
      this.props;
    const { recordArr, spin } = this.state;
    let export_arr = isChart ? exportArrChart : exportArr;
    const menu = (
      <Menu>
        {export_arr.map(item => (
          <Menu.Item key={item}>
            <a onClick={() => this.exportFile(item)}>下载 {item}</a>
          </Menu.Item>
        ))}
      </Menu>
    );
    return (
      <div className="bsa-record-container">
        <div className="left-record-container">
          <div className="title">分析记录：</div>
          <div className="record-input-container">
            <Select
              value={rnumber}
              onChange={this.props.recordSelect}
              dropdownMatchSelectWidth={false}
            >
              {recordArr.map(item => {
                return (
                  <Option value={item} key={item}>
                    {item == "origin" || deleteDisabled ? (
                      <span>{item}</span>
                    ) : (
                      <span>
                        {item}
                        <Icon
                          type="delete"
                          onClick={e => {
                            e.stopPropagation();
                            this.deleteClick(item);
                          }}
                          className="ar-component-delete"
                          style={{
                            color: "#53A9FF",
                            marginLeft: 20
                          }}
                        />
                      </span>
                    )}
                  </Option>
                );
              })}
            </Select>
          </div>
        </div>
        <div
          className="right-reload-download-container"
          style={{ display: "flex" }}
        >
          {isReload ? (
            <Tooltip placement="top" title="重新加载">
              <div className="sync-container">
                <Icon type="sync" spin={spin} onClick={this.reload} />
              </div>
            </Tooltip>
          ) : null}
          {isDownload ? (
            <Dropdown overlay={menu} placement="bottomCenter">
              <div
                style={{
                  display: "flex",
                  width: 32,
                  height: 32,
                  justifyContent: "center",
                  alignItems: "center",
                  cursor: "pointer",
                  borderRadius: 2,
                  background: "#f0f0f0"
                }}
                className="picrust-other"
              >
                <IconFont icon="icon-download" />
              </div>
            </Dropdown>
          ) : null}
        </div>
      </div>
    );
  }
}

export default BsaRecordComponent;
