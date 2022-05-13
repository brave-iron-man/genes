import React from "react";
import { IconFont } from "../../common/IconFontComponent";
import BsaHeaderComponent from "../../common/analysisCommon/BsaHeaderComponent";

const monitoringCallback = () => {};

const SNPdetectionIntroduce = () => {
  return (
    <div className="analysis-container">
      <BsaHeaderComponent
        firstTitle="InDel检测"
        secondTitle="分析介绍"
        monitoringCallback={monitoringCallback}
      />
      <div className="analysis-content">
        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>分析介绍</span>
          </div>
          <div className="introduce-content">
            <div>
              InDel是小型的Insertion和Deletion的总称。我们采用GenomeAnalysisTK
              v3.8软件包中的UnifiedGenotyper程序获得样品所有突变位点，stand_call_conf设置为30，stand_emit_conf设置为10，再利用SelectVariants命令来提取
              InDel 突变信息。
            </div>
            <div>
              为了保证InDel 结果的可靠性，进一步对 InDel
              位点进行过滤，过滤标准如下：
            </div>
            <div>(1) Fisher Test of Strand Bias(FS)≤200；</div>
            <div>(2) Read depth（DP）&gtl;4;</div>
            <div>(3) Quality Depth (QD)≥2；</div>
            <div>(4) ReadPosRankSum ≥ -20；</div>
            <div>(5) 去除有缺失的位点。</div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>InDel检测与统计</span>
          </div>
          <div className="introduce-content">
            <div>
              为了定位目标性状，每组性状相关样本一起call
              群体INDEL，经过上面条件的过滤对最终得到群体InDel在每个样本中的数目，并进行INDEL的长度的分布分析。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>InDel长度分布</span>
          </div>
          <div className="introduce-content">
            <div>
              对上述InDel检测与统计得到的InDel进行统计，得到INDEL的长度分布分析。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>InDel注释及结果统计</span>
          </div>
          <div className="introduce-content">
            <div>
              采用 ANNOVAR（Wang K, Li
              M等，2010）软件结合本项目的参考基因组注释信息，对检测到的InDel进行注释和统计。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default SNPdetectionIntroduce;
