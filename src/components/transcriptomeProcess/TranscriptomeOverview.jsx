import React, { Component } from "react";
import { Tabs } from "antd";
import TranscriptomeHeaderComponent from "../common/analysisCommon/TranscriptomeHeaderComponent";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { storageTranscriptome } from "../../redux/actions/storageTranscriptome";
import store from "../../redux/config/Store";

const { TabPane } = Tabs;
class TranscriptomeOverview extends Component {
  constructor(props) {
    super(props);
    this.state = {
      transcriptome_data: {}
    };
  }

  componentDidMount() {
    let param;
    if (this.props.location.state) {
      this.state.transcriptome_data = this.props.location.state;
      // this.state.transcriptome_data["project_id"] = "TR202007171757YT8N"; //临时调试使用的project_id
      param = this.props.location.state;
      this.props.storageTranscriptomeAction(this.state.transcriptome_data);
    } else {
      const transcriptome_data = this.props.transcriptome_data || {};
      // transcriptome_data["project_id"] = "TR202007171757YT8N"; //临时调试使用的project_id
      this.state.transcriptome_data = transcriptome_data;
      // this.props.storageTranscriptomeAction(this.state.transcriptome_data);
      param = transcriptome_data;
    }
  }

  render() {
    return (
      <div className="analysis-container">
        <TranscriptomeHeaderComponent firstTitle="项目概况" />
        <div className="analysis-content tabs-modify">
          {/* <Tabs defaultActiveKey="1" onChange={this.callback}>
            <TabPane tab="项目信息" key="1">
              <div className="project-overview other-table-container"></div>
            </TabPane>
            <TabPane tab="样本信息" key="2">
              <div className="project-overview other-table-container"></div>
            </TabPane>
            <TabPane tab="分析参数" key="3">
              <div className="project-overview other-table-container"></div>
            </TabPane>
            <TabPane tab="参考基因组" key="4">
              <div className="project-overview other-table-container"></div>
            </TabPane>
          </Tabs> */}
        </div>
      </div>
    );
  }
}

const mapStateToProps = state => {
  return {
    transcriptome_data: state.transcriptome.transcriptome_data
  };
};

const mapDispatchToProps = dispatch => {
  return {
    storageTranscriptomeAction: bindActionCreators(
      storageTranscriptome,
      dispatch
    )
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(TranscriptomeOverview);
