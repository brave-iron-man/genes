import React from "react";
import { IconFont } from "../../common/IconFontComponent";
import BsaHeaderComponent from "../../common/analysisCommon/BsaHeaderComponent";
const monitoringCallback = () => {};

const SNPdetectionIntroduce = () => {
  return (
    <div className="analysis-container">
      <BsaHeaderComponent
        firstTitle="SNP检测"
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
              SNP(单核苷酸多态性)主要是指在基因组水平上由单个核苷酸的变异所引起的DNA序列多态性，包括单个碱基的转换、颠换等。采用GATK软件（Zhu
              P Fau He等，2015）来进行SNP的检测，具体操作步骤如下：
            </div>
            <div>
              (1) InDel附近的alignments 通常不可靠，需要利用已知的InDel信息进行
              realignment。分两步：第一步利用GATK
              软件包中的RealignerTargetCreator命令，输出一个包含所有可能的InDels的文件；第二步利用IndelRealigner命令对所有InDels附近的reads
              进行重新比对，以提高SNP预测的准确率。
            </div>
            <div>
              (2)
              采用UnifiedGenotyper程序获得样品的SNP位点，stand_call_conf设置为30，stand_emit_conf设置为10；
            </div>
            <div>
              为了保证 SNP
              位点的可靠性，进一步对获得的SNP位点进行过滤，过滤标准如下：
            </div>
            <div>(1) Fisher test of strand bias (FS) ≤ 60；</div>
            <div>(2) HaplotypeScore≤ 13.0；</div>
            <div>(3) Mapping Quality (MQ)≥ 40；</div>
            <div>(4) Quality Depth(QD) ≥ 2；</div>
            <div>(5) ReadPosRankSum≥ -8.0；</div>
            <div>(6) MQRankSum&gt; -12.5；</div>
            <div>(7) alternative allele called in ≥ 4 reads</div>
            <div>(8) 去除存在缺失的位点。</div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>SNP检测及统计</span>
          </div>
          <div className="introduce-content">
            <div>
              为了定位目标性状，每组性状相关样本一起call
              群体SNP，经过上面条件的过滤对最终得到群体SNP在每个样本中的数目，并绘制每条染色体上SNP的分布图。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>SNP染色体上的分布</span>
          </div>
          <div className="introduce-content">
            <div>
              根据SNP检测及统计得到的SNP，以滑窗方式进行绘制每条染色体上SNP的分布图。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>SNP突变碱基偏好性分析</span>
          </div>
          <div className="introduce-content">
            <div>
              为更加深入的研究突变的特征，根据突变前后碱基的类型可以看出不同类型的
              SNP突变位点前后不同碱基的偏好性。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>SNP突变频谱分析</span>
          </div>
          <div className="introduce-content">
            <div>
              基因组SNP
              突变可以分成6类。以T:A&gt;C:G为例，此种类型SNP突变包括T&gt;C和A&gt;G。由于测序数据既可比对到参考基因组的正链，也可比对到参考基因组的负链，当T&gt;C类型突变出现在参考基因组正链上，A&gt;G类型突变即在参考基因组负链的相同位置，所以将T&gt;C和A&gt;G划分成一类。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>SNP注释及结果统计</span>
          </div>
          <div className="introduce-content">
            <div>
              采用ANNOVAR（Wang K, Li
              M等，2010）软件结合本项目的参考基因组注释信息对变异位点进行注释，ANNOVAR会根据基因组的基因和功能区域的分布进行分析，对每个SNP所在的位置和功能进行统计，并对每个变异类型的功能进行统计。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default SNPdetectionIntroduce;
